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

# AI bot and OpenAI integration removed. AI-specific routes and helper functions were deleted.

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
