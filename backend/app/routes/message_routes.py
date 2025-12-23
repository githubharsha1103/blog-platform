from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.user import User
from app.models.message import Message
from app.models.follow import Follow
from datetime import datetime

message_bp = Blueprint('messages', __name__, url_prefix='/messages')

# Get all conversations (people you've exchanged messages with)
@message_bp.route('/conversations', methods=['GET'])
@jwt_required()
def get_conversations():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user:
        return jsonify({'error': 'User not found'}), 404

    # Get all users you've sent messages to or received messages from
    sent_to = db.session.query(User).join(
        Message, Message.receiver_id == User.id
    ).filter(Message.sender_id == user_id).all()

    received_from = db.session.query(User).join(
        Message, Message.sender_id == User.id
    ).filter(Message.receiver_id == user_id).all()

    # Combine and remove duplicates
    contacts = list(set(sent_to + received_from))
    contacts = [c for c in contacts if c.id != user_id]  # Remove self

    conversations = []
    for contact in contacts:
        last_message = Message.query.filter(
            db.or_(
                db.and_(Message.sender_id == user_id, Message.receiver_id == contact.id),
                db.and_(Message.sender_id == contact.id, Message.receiver_id == user_id)
            )
        ).order_by(Message.created_at.desc()).first()

        conversations.append({
            'id': contact.id,
            'username': contact.username,
            'email': contact.email,
            'last_message': last_message.content if last_message else None,
            'last_message_time': last_message.created_at.isoformat() if last_message else None
        })

    return jsonify({'conversations': conversations}), 200

# Get messages between current user and another user
@message_bp.route('/conversations/<int:user_id>', methods=['GET'])
@jwt_required()
def get_messages(user_id):
    current_user_id = int(get_jwt_identity())
    
    messages = Message.query.filter(
        db.or_(
            db.and_(Message.sender_id == current_user_id, Message.receiver_id == user_id),
            db.and_(Message.sender_id == user_id, Message.receiver_id == current_user_id)
        )
    ).order_by(Message.created_at.asc()).all()
    
    # Mark received messages as read
    Message.query.filter(
        Message.receiver_id == current_user_id,
        Message.sender_id == user_id,
        Message.is_read == False
    ).update({'is_read': True})
    db.session.commit()
    
    messages_data = []
    for msg in messages:
        messages_data.append({
            'id': msg.id,
            'sender_id': msg.sender_id,
            'receiver_id': msg.receiver_id,
            'content': msg.content,
            'created_at': msg.created_at.isoformat(),
            'is_read': msg.is_read
        })
    
    return jsonify({'messages': messages_data}), 200

# Send a message
@message_bp.route('/conversations/<int:receiver_id>/send', methods=['POST'])
@jwt_required()
def send_message(receiver_id):
    current_user_id = int(get_jwt_identity())
    data = request.get_json()

    if not data or not data.get('content'):
        return jsonify({'error': 'Content is required'}), 400

    # Check if receiver exists
    receiver = User.query.get(receiver_id)
    if not receiver:
        return jsonify({'error': 'Receiver not found'}), 404

    # Allow messaging - follow check removed to enable direct messaging from posts
    # Users can message anyone, and conversations will be created as needed

    message = Message(
        sender_id=current_user_id,
        receiver_id=receiver_id,
        content=data.get('content')
    )

    db.session.add(message)
    db.session.commit()

    return jsonify({
        'id': message.id,
        'sender_id': message.sender_id,
        'receiver_id': message.receiver_id,
        'content': message.content,
        'created_at': message.created_at.isoformat()
    }), 201

# Get user by username
@message_bp.route('/user/<username>', methods=['GET'])
@jwt_required()
def get_user_by_username(username):
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({
        'id': user.id,
        'username': user.username,
        'email': user.email
    }), 200

# Get unread message count
@message_bp.route('/unread', methods=['GET'])
@jwt_required()
def get_unread_count():
    user_id = int(get_jwt_identity())
    unread_count = Message.query.filter_by(receiver_id=user_id, is_read=False).count()
    return jsonify({'unread_count': unread_count}), 200
