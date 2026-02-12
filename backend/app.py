from flask import Flask, request, jsonify
from flask_cors import CORS
import psycopg2
from psycopg2.extras import RealDictCursor
import bcrypt
import jwt
import os
from datetime import datetime, timedelta
from functools import wraps
import requests

app = Flask(__name__)
CORS(app)

# Configuration
app.config['SECRET_KEY'] = os.getenv('JWT_SECRET', 'your-secret-key-here')
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')

# Database Connection
def get_db_connection():
    conn = psycopg2.connect(
        host=os.getenv('DB_HOST', 'localhost'),
        database=os.getenv('DB_NAME', 'mycraft'),
        user=os.getenv('DB_USER', 'postgres'),
        password=os.getenv('DB_PASSWORD', 'postgres'),
        port=os.getenv('DB_PORT', 5432)
    )
    return conn

# JWT Authentication Decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            try:
                token = request.headers['Authorization'].split(' ')[1]
            except IndexError:
                return jsonify({'error': 'Invalid token format'}), 401

        if not token:
            return jsonify({'error': 'Token is missing'}), 401

        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user = data
        except:
            return jsonify({'error': 'Invalid token'}), 401

        return f(current_user, *args, **kwargs)
    return decorated

# ==================== Authentication Routes ====================

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data.get('email') or not data.get('password') or not data.get('name'):
        return jsonify({'error': 'Missing required fields'}), 400

    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Hash password
        hashed_password = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # Insert user
        cur.execute(
            'INSERT INTO users (email, password, name) VALUES (%s, %s, %s) RETURNING id, email, name',
            (data['email'], hashed_password, data['name'])
        )
        
        user = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify({
            'message': 'User registered successfully',
            'user': {'id': user[0], 'email': user[1], 'name': user[2]}
        }), 201
        
    except psycopg2.IntegrityError:
        conn.rollback()
        cur.close()
        conn.close()
        return jsonify({'error': 'Email already exists'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Missing credentials'}), 400

    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('SELECT * FROM users WHERE email = %s', (data['email'],))
        user = cur.fetchone()
        cur.close()
        conn.close()
        
        if not user:
            return jsonify({'error': 'Invalid credentials'}), 401
        
        # Check password
        if not bcrypt.checkpw(data['password'].encode('utf-8'), user['password'].encode('utf-8')):
            return jsonify({'error': 'Invalid credentials'}), 401
        
        # Generate JWT
        token = jwt.encode(
            {
                'id': user['id'],
                'email': user['email'],
                'exp': datetime.utcnow() + timedelta(days=7)
            },
            app.config['SECRET_KEY'],
            algorithm='HS256'
        )
        
        return jsonify({
            'token': token,
            'user': {
                'id': user['id'],
                'email': user['email'],
                'name': user['name']
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== Products Routes ====================

@app.route('/api/products', methods=['GET'])
def get_products():
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute('SELECT * FROM products')
        products = cur.fetchall()
        cur.close()
        conn.close()
        
        # Convert to list of dicts
        products_list = []
        for product in products:
            products_list.append({
                'id': product['id'],
                'name': product['name'],
                'type': product['type'],
                'category': product['category'],
                'base_price': float(product['base_price']),
                'image': product['image'],
                'description': product['description'],
                'customization_options': product['customization_options']
            })
        
        return jsonify(products_list), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== Orders Routes ====================

@app.route('/api/orders', methods=['POST'])
@token_required
def create_order(current_user):
    data = request.get_json()
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Create order
        cur.execute(
            'INSERT INTO orders (user_id, total, status) VALUES (%s, %s, %s) RETURNING id',
            (current_user['id'], data['total'], 'pending')
        )
        
        order_id = cur.fetchone()[0]
        
        # Add order items
        for item in data['items']:
            cur.execute(
                '''INSERT INTO order_items (order_id, product_id, quantity, customizations, price)
                   VALUES (%s, %s, %s, %s, %s)''',
                (order_id, item['product']['id'], item['quantity'], 
                 str(item['customization']), item['price'])
            )
        
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify({'orderId': order_id, 'message': 'Order created successfully'}), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== AI Bot Routes ====================

@app.route('/api/ai/chat', methods=['POST'])
@token_required
def ai_chat(current_user):
    data = request.get_json()
    message = data.get('message')
    conversation_type = data.get('conversationType', 'general')
    
    try:
        # Get response from OpenAI or use fallback
        ai_response = get_ai_response(message, conversation_type)
        
        # Save to database
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute(
            '''INSERT INTO ai_chat_history (user_id, message, response, conversation_type)
               VALUES (%s, %s, %s, %s)''',
            (current_user['id'], message, ai_response, conversation_type)
        )
        
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify({
            'message': message,
            'response': ai_response,
            'conversationType': conversation_type
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/chat-history', methods=['GET'])
@token_required
def get_chat_history(current_user):
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        cur.execute(
            '''SELECT * FROM ai_chat_history WHERE user_id = %s 
               ORDER BY created_at DESC LIMIT 50''',
            (current_user['id'],)
        )
        
        chats = cur.fetchall()
        cur.close()
        conn.close()
        
        return jsonify(list(chats)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/suggestions/<product_type>', methods=['GET'])
@token_required
def get_suggestions(current_user, product_type):
    suggestions = get_design_suggestions(product_type)
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute(
            '''INSERT INTO design_suggestions (user_id, product_type, suggestion, design_specs)
               VALUES (%s, %s, %s, %s)''',
            (current_user['id'], product_type, suggestions['text'], str(suggestions['specs']))
        )
        
        conn.commit()
        cur.close()
        conn.close()
        
    except Exception as e:
        print(f"Error saving suggestion: {e}")
    
    return jsonify(suggestions), 200

@app.route('/api/ai/create-design', methods=['POST'])
@token_required
def create_design(current_user):
    data = request.get_json()
    
    design = {
        'productType': data.get('productType'),
        'description': f"Custom {data.get('productType')} design",
        'requirements': data.get('requirements'),
        'style': data.get('style'),
        'colors': data.get('colors'),
        'layout': 'custom',
        'timestamp': datetime.now().isoformat()
    }
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute(
            '''INSERT INTO design_suggestions (user_id, product_type, suggestion, design_specs)
               VALUES (%s, %s, %s, %s)''',
            (current_user['id'], design['productType'], 
             f"Custom design: {data.get('requirements')}", str(design))
        )
        
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify({
            'success': True,
            'design': design,
            'message': 'Design created based on your requirements'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== AI Helper Functions ====================

def get_ai_response(message, conversation_type):
    """Get response from OpenAI API or fallback"""
    
    if OPENAI_API_KEY:
        try:
            headers = {
                'Authorization': f'Bearer {OPENAI_API_KEY}',
                'Content-Type': 'application/json'
            }
            
            system_prompt = (
                'You are a creative design assistant helping customers customize products. '
                'Provide design suggestions, color combinations, and layout recommendations. '
                'Be specific and helpful.' if conversation_type == 'design'
                else 'You are a helpful customer service assistant for MyCraft.'
            )
            
            payload = {
                'model': 'gpt-3.5-turbo',
                'messages': [
                    {'role': 'system', 'content': system_prompt},
                    {'role': 'user', 'content': message}
                ],
                'temperature': 0.7,
                'max_tokens': 500
            }
            
            response = requests.post('https://api.openai.com/v1/chat/completions', 
                                    headers=headers, json=payload)
            
            if response.status_code == 200:
                return response.json()['choices'][0]['message']['content']
        except Exception as e:
            print(f"OpenAI API error: {e}")
    
    # Fallback responses
    return get_fallback_response(message)

def get_fallback_response(message):
    """Fallback AI responses when OpenAI is unavailable"""
    
    message_lower = message.lower()
    
    if 'color' in message_lower or 'colours' in message_lower:
        return 'I recommend trying vibrant colors like navy blue, burgundy, or forest green. These colors work great for custom apparel! You can also try:\n• Pastel shades (soft pink, mint, lavender)\n• Earth tones (terracotta, olive, sand)\n• Bold neons (hot pink, electric blue, lime)'
    elif 'design' in message_lower or 'pattern' in message_lower:
        return 'Consider these design styles:\n• Minimalist designs with bold typography\n• Vintage-inspired graphics\n• Geometric patterns\n• Nature-inspired motifs\n• Abstract art\n• Custom text/monograms\nThey tend to be timeless and look great on all products.'
    elif 'size' in message_lower or 'fit' in message_lower:
        return 'Sizing recommendations:\n• T-shirts: Small (S), Medium (M), Large (L), XL, 2XL\n• Pillows: 16"x16", 18"x18", 20"x20" available\n• Chains: 16", 18", 20", 24", 30" lengths\nFor best results, choose based on your preferences and body type.'
    elif 'price' in message_lower or 'cost' in message_lower:
        return 'Pricing Structure:\n• Base products: $15-$50\n• Simple customization (+$5-$10)\n• Advanced designs (+$15-$30)\n• Premium materials (+$10-$20)\nMore custom work = higher quality results!'
    elif 'material' in message_lower or 'fabric' in message_lower:
        return 'Material options:\n• T-shirts: 100% Cotton, Cotton Blend, Performance Fabric\n• Pillows: Polyester, Cotton, Linen, Fleece\n• Chains: Gold-plated, Silver-plated, Stainless Steel\nEach has different durability and feel qualities.'
    elif 'help' in message_lower or 'feature' in message_lower or 'can you' in message_lower:
        return 'I can help you with:\n✓ Design suggestions based on product type\n✓ Color and pattern recommendations\n✓ Size and material guidance\n✓ Custom design creation\n✓ Pricing information\n✓ Customization options\nWhat would you like help with?'
    else:
        return "I'm here to help with your custom design! I can assist with:\n• Choosing colors and patterns\n• Design suggestions\n• Sizing recommendations\n• Material selection\n• Custom design creation\n• Pricing information\n\nWhat would you like help with?"

def get_design_suggestions(product_type):
    """Generate product-specific design suggestions"""
    
    suggestions_map = {
        'tshirt': {
            'text': 'Consider minimalist designs with bold typography or vintage-inspired graphics. Trending colors include charcoal, burgundy, and sage green.',
            'specs': {
                'layout': 'center-front',
                'colorSchemes': ['monochrome', 'two-tone', 'vintage'],
                'styles': ['minimalist', 'vintage', 'modern']
            }
        },
        'pillow': {
            'text': 'Soft pastel colors work well for pillows. Try geometric patterns or nature-inspired designs. Consider symmetrical layouts.',
            'specs': {
                'layout': 'full-cover',
                'colorSchemes': ['pastels', 'neutral', 'earth-tones'],
                'patterns': ['geometric', 'floral', 'abstract']
            }
        },
        'chain': {
            'text': 'Minimalist pendants are popular. Consider engraving initials or symbols. Gold and silver remain timeless.',
            'specs': {
                'styles': ['minimalist', 'classic', 'modern'],
                'materials': ['gold', 'silver', 'platinum'],
                'engravingOptions': True
            }
        }
    }
    
    return suggestions_map.get(product_type, suggestions_map['tshirt'])

# ==================== File Upload Routes ====================

@app.route('/api/upload', methods=['POST'])
@token_required
def upload_file(current_user):
    if 'image' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    try:
        filename = f"upload_{datetime.now().timestamp()}_{file.filename}"
        file.save(f"uploads/{filename}")
        
        return jsonify({'imageUrl': f"/uploads/{filename}"}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== Error Handlers ====================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

# ==================== Health Check ====================

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy'}), 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=3001)
