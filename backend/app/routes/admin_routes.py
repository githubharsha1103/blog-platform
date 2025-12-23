from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user import User
from app.models.post import Post
from app.models.post_meta import PostMeta
from app.extensions import db

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")


def _is_admin(user_id):
    user = User.query.get(user_id)
    return user is not None and user.role == "admin"


@admin_bp.route("/posts", methods=["GET"])
@jwt_required()
def admin_list_posts():
    user_id = int(get_jwt_identity())
    if not _is_admin(user_id):
        return jsonify({"message": "Forbidden"}), 403

    posts = Post.query.order_by(Post.id.desc()).all()
    result = []
    for post in posts:
        result.append({
            "id": post.id,
            "title": post.title,
            "content": post.content,
            "user_id": post.user_id,
            "author": post.user.username if post.user else None
        })

    return jsonify({"posts": result}), 200


@admin_bp.route("/posts/<int:post_id>", methods=["PUT"])
@jwt_required()
def admin_update_post(post_id):
    user_id = int(get_jwt_identity())
    if not _is_admin(user_id):
        return jsonify({"message": "Forbidden"}), 403

    data = request.get_json(force=True)
    post = Post.query.get(post_id)
    if not post:
        return jsonify({"message": "Post not found"}), 404

    post.title = data.get("title") or post.title
    post.content = data.get("content") or post.content
    db.session.commit()

    return jsonify({"message": "Post updated by admin"}), 200


@admin_bp.route("/posts/<int:post_id>", methods=["DELETE"])
@jwt_required()
def admin_delete_post(post_id):
    user_id = int(get_jwt_identity())
    if not _is_admin(user_id):
        return jsonify({"message": "Forbidden"}), 403

    post = Post.query.get(post_id)
    if not post:
        return jsonify({"message": "Post not found"}), 404

    db.session.delete(post)
    db.session.commit()

    return jsonify({"message": "Post deleted by admin"}), 200


@admin_bp.route("/users", methods=["GET"])
@jwt_required()
def admin_list_users():
    user_id = int(get_jwt_identity())
    if not _is_admin(user_id):
        return jsonify({"message": "Forbidden"}), 403

    users = User.query.order_by(User.id.asc()).all()
    result = []
    for u in users:
        result.append({
            "id": u.id,
            "username": u.username,
            "email": u.email,
            "role": u.role,
            "restricted": u.restricted if hasattr(u, 'restricted') else False
        })

    return jsonify({"users": result}), 200


@admin_bp.route("/users/<int:user_id>/role", methods=["PUT"])
@jwt_required()
def admin_change_role(user_id):
    actor_id = int(get_jwt_identity())
    if not _is_admin(actor_id):
        return jsonify({"message": "Forbidden"}), 403

    data = request.get_json(force=True)
    new_role = data.get("role")
    if new_role not in ("user", "admin"):
        return jsonify({"message": "Invalid role"}), 400

    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404

    user.role = new_role
    db.session.commit()

    return jsonify({"message": "User role updated"}), 200


@admin_bp.route("/users/<int:user_id>/posts", methods=["GET"])
@jwt_required()
def admin_get_user_posts(user_id):
    actor_id = int(get_jwt_identity())
    if not _is_admin(actor_id):
        return jsonify({"message": "Forbidden"}), 403

    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404

    posts = Post.query.filter_by(user_id=user_id).order_by(Post.id.desc()).all()
    result = []
    for post in posts:
        meta = PostMeta.query.filter_by(post_id=post.id).first()
        result.append({
            "id": post.id,
            "title": post.title,
            "content": post.content,
            "topic": meta.topic if meta else "General",
            "likes": meta.likes if meta else 0
        })

    return jsonify({"posts": result}), 200


@admin_bp.route("/users/<int:user_id>/restrict", methods=["PUT"])
@jwt_required()
def admin_restrict_user(user_id):
    actor_id = int(get_jwt_identity())
    if not _is_admin(actor_id):
        return jsonify({"message": "Forbidden"}), 403

    data = request.get_json(force=True)
    restricted = data.get("restricted", False)

    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404

    user.restricted = bool(restricted)
    db.session.commit()

    return jsonify({"message": "User restriction updated"}), 200
