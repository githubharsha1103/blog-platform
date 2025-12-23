from flask import Blueprint, request, jsonify
from app.models.user import User
from app.extensions import db
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user_meta import UserMeta
from app.models.follow import Follow

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(force=True)

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if not username or not email or not password:
        return jsonify({"message": "All fields are required"}), 400

    hashed_password = generate_password_hash(password)

    user = User(
        username=username,
        email=email,
        password=hashed_password
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User registered successfully"}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(force=True)

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"message": "Email and password required"}), 400

    user = User.query.filter_by(email=email).first()

    if not user or not check_password_hash(user.password, password):
        return jsonify({"message": "Invalid credentials"}), 401

    # Check if user is restricted
    if hasattr(user, 'restricted') and user.restricted:
        return jsonify({"message": "Account is restricted. Contact administrator."}), 403

    access_token = create_access_token(identity=str(user.id))


    return jsonify({
        "message": "Login successful",
        "access_token": access_token
    }), 200
@auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    return jsonify({
        "id": user.id,
        "username": user.username,
        "email": user.email
    }), 200


@auth_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    data = request.get_json(force=True)

    username = data.get("username")
    email = data.get("email")

    if not username or not email:
        return jsonify({"message": "Username and email are required"}), 400

    # Check if username is already taken by another user
    existing_user = User.query.filter_by(username=username).first()
    if existing_user and existing_user.id != user_id:
        return jsonify({"message": "Username already taken"}), 400

    # Check if email is already taken by another user
    existing_email = User.query.filter_by(email=email).first()
    if existing_email and existing_email.id != user_id:
        return jsonify({"message": "Email already taken"}), 400

    user.username = username
    user.email = email
    db.session.commit()

    return jsonify({
        "message": "Profile updated successfully",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email
        }
    }), 200


@auth_bp.route('/users/<string:username>/follow', methods=['POST'])
@jwt_required()
def follow_user(username):
    actor_id = int(get_jwt_identity())
    target = User.query.filter_by(username=username).first()
    if not target:
        return jsonify({'message': 'User not found'}), 404

    if actor_id == target.id:
        return jsonify({'message': 'Cannot follow yourself'}), 400

    existing = Follow.query.filter_by(follower_id=actor_id, following_id=target.id).first()
    if existing:
        return jsonify({'message': 'Already following'}), 400

    follow = Follow(follower_id=actor_id, following_id=target.id)
    db.session.add(follow)
    db.session.commit()

    follower_count = Follow.query.filter_by(following_id=target.id).count()
    return jsonify({'message': 'Followed', 'followers': follower_count}), 200


@auth_bp.route('/users/<string:username>/unfollow', methods=['POST'])
@jwt_required()
def unfollow_user(username):
    actor_id = int(get_jwt_identity())
    target = User.query.filter_by(username=username).first()
    if not target:
        return jsonify({'message': 'User not found'}), 404

    follow = Follow.query.filter_by(follower_id=actor_id, following_id=target.id).first()
    if not follow:
        return jsonify({'message': 'Not following'}), 400

    db.session.delete(follow)
    db.session.commit()

    follower_count = Follow.query.filter_by(following_id=target.id).count()
    return jsonify({'message': 'Unfollowed', 'followers': follower_count}), 200


@auth_bp.route("/user", methods=["GET"])
@jwt_required()
def user_info():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    return jsonify({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role
    }), 200
