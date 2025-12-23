#!/usr/bin/env python3
import os
import sys
import random
from datetime import datetime, timedelta

# Make backend package importable
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from run import app
from app.extensions import db
from app.models.user import User
from app.models.post import Post
from app.models.post_meta import PostMeta
from app.models.follow import Follow
from app.models.bookmark import Bookmark

# Sample data for different users and their topics
USER_TOPICS = {
    'user1': {
        'topic': 'Technology',
        'posts': [
            {'title': 'The Future of Artificial Intelligence', 'content': 'AI is revolutionizing every industry. From healthcare to finance, machine learning algorithms are making processes more efficient and accurate. The key challenge remains ethical implementation and ensuring AI benefits all of humanity.', 'public': True},
            {'title': 'Quantum Computing Breakthroughs', 'content': 'Recent advances in quantum computing have brought us closer to solving complex problems that were previously impossible. Error correction and scalability remain the biggest hurdles, but progress is accelerating rapidly.', 'public': True},
            {'title': 'Blockchain Beyond Cryptocurrency', 'content': 'Blockchain technology has applications far beyond digital currencies. Supply chain management, voting systems, and decentralized identity are just a few areas where this technology is making an impact.', 'public': False},
            {'title': 'The Rise of Edge Computing', 'content': 'As IoT devices proliferate, edge computing is becoming essential. Processing data closer to the source reduces latency and bandwidth usage, enabling real-time applications and improved user experiences.', 'public': True},
            {'title': 'Cybersecurity in the AI Era', 'content': 'With AI becoming more prevalent, cybersecurity strategies must evolve. Machine learning can both enhance and threaten security, making it crucial to stay ahead of emerging threats.', 'public': True},
        ]
    },
    'user2': {
        'topic': 'Web Development',
        'posts': [
            {'title': 'Modern JavaScript Frameworks', 'content': 'React, Vue, and Angular continue to evolve, offering developers powerful tools for building interactive web applications. The ecosystem is rich with libraries and best practices that make development more efficient.', 'public': True},
            {'title': 'The Power of TypeScript', 'content': 'TypeScript brings static typing to JavaScript, catching errors at compile time and making large-scale applications more maintainable. The learning curve is worth it for serious web development projects.', 'public': True},
            {'title': 'CSS Grid vs Flexbox', 'content': 'Both CSS Grid and Flexbox are powerful layout systems. Understanding when to use each one is crucial for creating responsive, maintainable layouts. Grid excels at two-dimensional layouts while Flexbox handles one-dimensional spacing perfectly.', 'public': True},
            {'title': 'Progressive Web Apps', 'content': 'PWAs combine the best of web and mobile apps. Service workers, web app manifests, and modern APIs enable offline functionality and native-like experiences in the browser.', 'public': False},
        ]
    },
    'user3': {
        'topic': 'Data Science',
        'posts': [
            {'title': 'Machine Learning Fundamentals', 'content': 'Understanding the basics of supervised and unsupervised learning is essential for any data scientist. From linear regression to neural networks, the field offers endless possibilities for solving real-world problems.', 'public': True},
            {'title': 'Big Data Analytics', 'content': 'Processing and analyzing massive datasets requires specialized tools and techniques. Apache Spark, Hadoop, and cloud-based solutions have made big data accessible to organizations of all sizes.', 'public': True},
            {'title': 'Data Visualization Best Practices', 'content': 'Effective data visualization communicates insights clearly. Tools like Tableau, Power BI, and custom D3.js implementations help turn complex data into understandable stories.', 'public': True},
            {'title': 'Ethics in Data Science', 'content': 'As data becomes more valuable, ethical considerations become paramount. Privacy, bias, and transparency must be prioritized to ensure responsible use of data science techniques.', 'public': True},
            {'title': 'Time Series Analysis', 'content': 'Predicting future values based on historical data is crucial in many domains. ARIMA models, Prophet, and deep learning approaches each have their place in time series forecasting.', 'public': False},
            {'title': 'Natural Language Processing', 'content': 'NLP enables computers to understand and generate human language. From sentiment analysis to machine translation, the applications are vast and growing rapidly.', 'public': True},
        ]
    },
    'user4': {
        'topic': 'Design',
        'posts': [
            {'title': 'The Psychology of Color', 'content': 'Color influences emotions and behavior. Understanding color theory helps designers create more effective and engaging user experiences. Cultural context also plays a significant role in color perception.', 'public': True},
            {'title': 'Minimalist Design Principles', 'content': 'Less is often more in design. Minimalism focuses attention, reduces cognitive load, and creates elegant solutions. The challenge lies in achieving simplicity without sacrificing functionality.', 'public': True},
            {'title': 'Accessibility in Design', 'content': 'Inclusive design ensures products work for everyone. Considering color contrast, keyboard navigation, and screen readers from the start creates better experiences for all users.', 'public': True},
            {'title': 'Design Systems at Scale', 'content': 'Large organizations need consistent design systems. Component libraries, style guides, and design tokens ensure cohesive experiences across products and platforms.', 'public': False},
        ]
    },
    'user5': {
        'topic': 'Business',
        'posts': [
            {'title': 'Digital Transformation Strategies', 'content': 'Successfully transforming traditional businesses for the digital age requires careful planning and execution. Technology adoption, culture change, and process optimization are all critical components.', 'public': True},
            {'title': 'Remote Work Productivity', 'content': 'The shift to remote work has changed how we think about productivity. Tools, communication strategies, and work-life balance all play important roles in maintaining team effectiveness.', 'public': True},
            {'title': 'Sustainable Business Practices', 'content': 'Environmental and social responsibility are becoming business imperatives. Companies that embrace sustainability often find competitive advantages and stronger stakeholder relationships.', 'public': True},
            {'title': 'Innovation Management', 'content': 'Fostering innovation requires the right culture and processes. From idea generation to implementation, organizations need structured approaches to drive continuous improvement.', 'public': True},
            {'title': 'Leadership in Crisis', 'content': 'Effective leadership becomes even more critical during challenging times. Communication, empathy, and decisive action help organizations navigate uncertainty successfully.', 'public': False},
        ]
    },
    'user6': {
        'topic': 'Mobile Development',
        'posts': [
            {'title': 'Cross-Platform Development', 'content': 'React Native and Flutter enable developers to build apps for multiple platforms with a single codebase. Each framework has its strengths and trade-offs to consider.', 'public': True},
            {'title': 'iOS vs Android Development', 'content': 'Native development for each platform offers the best performance and user experience. Understanding platform-specific design guidelines and development practices is essential.', 'public': True},
            {'title': 'App Store Optimization', 'content': 'ASO is crucial for app discoverability. Keywords, descriptions, and user reviews all influence how apps perform in app store search results.', 'public': True},
            {'title': 'Mobile UI/UX Trends', 'content': 'Mobile design continues to evolve with new interaction patterns and technologies. Gesture-based navigation, dark modes, and voice interfaces are shaping the future of mobile experiences.', 'public': False},
        ]
    },
    'user7': {
        'topic': 'DevOps',
        'posts': [
            {'title': 'Container Orchestration', 'content': 'Kubernetes and Docker have revolutionized application deployment. Understanding containerization, orchestration, and microservices is essential for modern software delivery.', 'public': True},
            {'title': 'CI/CD Pipelines', 'content': 'Automated testing and deployment pipelines ensure code quality and faster delivery. Tools like Jenkins, GitLab CI, and GitHub Actions make implementation accessible.', 'public': True},
            {'title': 'Infrastructure as Code', 'content': 'IaC enables teams to manage infrastructure programmatically. Terraform, CloudFormation, and Ansible provide different approaches to infrastructure automation.', 'public': True},
            {'title': 'Monitoring and Observability', 'content': 'Understanding system behavior requires comprehensive monitoring. Logs, metrics, and traces help teams identify issues and optimize performance.', 'public': False},
            {'title': 'Security in DevOps', 'content': 'DevSecOps integrates security throughout the development lifecycle. Automated security testing, vulnerability scanning, and compliance checks are essential practices.', 'public': True},
        ]
    },
    'user8': {
        'topic': 'Writing',
        'posts': [
            {'title': 'The Art of Storytelling', 'content': 'Great stories connect with readers on an emotional level. Understanding narrative structure, character development, and pacing creates more engaging content.', 'public': True},
            {'title': 'Technical Writing Best Practices', 'content': 'Clear, concise technical documentation is invaluable. Structured writing, consistent terminology, and reader-focused approaches improve comprehension and usability.', 'public': True},
            {'title': 'Content Marketing Strategies', 'content': 'Effective content marketing requires understanding your audience and their needs. SEO, social media, and email marketing all play roles in successful content distribution.', 'public': True},
            {'title': 'Writing for Different Audiences', 'content': 'Tailoring content for specific audiences improves engagement. Understanding reader expertise levels, interests, and motivations helps create more relevant content.', 'public': False},
        ]
    },
    'user9': {
        'topic': 'Photography',
        'posts': [
            {'title': 'Composition Techniques', 'content': 'The rule of thirds, leading lines, and framing are fundamental composition tools. Understanding these principles helps photographers create more visually appealing images.', 'public': True},
            {'title': 'Lighting Fundamentals', 'content': 'Light is the most important element in photography. Understanding natural light, artificial lighting, and light modifiers enables photographers to control the mood and impact of their images.', 'public': True},
            {'title': 'Post-Processing Workflow', 'content': 'Digital editing enhances photographs without compromising authenticity. Understanding color correction, retouching, and creative effects creates a complete workflow.', 'public': True},
            {'title': 'Street Photography Ethics', 'content': 'Photographing people in public spaces requires sensitivity and respect. Understanding privacy concerns and cultural contexts helps photographers work responsibly.', 'public': False},
        ]
    },
    'user10': {
        'topic': 'Fitness',
        'posts': [
            {'title': 'Strength Training Fundamentals', 'content': 'Building strength requires progressive overload and proper form. Compound movements, progressive overload, and recovery are essential for long-term success.', 'public': True},
            {'title': 'Nutrition for Performance', 'content': 'Proper nutrition supports training and recovery. Understanding macronutrients, micronutrients, and timing helps athletes optimize their performance and health.', 'public': True},
            {'title': 'Injury Prevention', 'content': 'Preventing injuries requires proper warm-up, form, and recovery strategies. Listening to your body and addressing imbalances early prevents many common issues.', 'public': True},
            {'title': 'Mental Health in Fitness', 'content': 'Physical and mental health are interconnected. Exercise can improve mood and reduce stress, but overtraining can have negative effects. Balance is key.', 'public': False},
            {'title': 'Training for Different Goals', 'content': 'Different fitness goals require different approaches. Whether building muscle, losing fat, or improving endurance, understanding periodization and progression is crucial.', 'public': True},
        ]
    }
}

SAMPLE_COMMENTS = [
    "Great article! Really enjoyed reading this.",
    "Thanks for sharing this insightful piece.",
    "This is exactly what I was looking for. Well done!",
    "Interesting perspective on this topic.",
    "You've explained this so clearly. Thank you!",
    "This gave me a lot to think about.",
    "Excellent work! Keep it up.",
    "Very informative and well-written.",
    "I learned something new today. Thanks!",
    "This resonates with my experience.",
    "Well-researched and thoughtfully presented.",
    "This is a must-read for anyone interested in the topic.",
    "Your writing style is engaging and easy to follow.",
    "This provides valuable insights. Appreciate it.",
    "You've covered all the important aspects.",
    "This is a comprehensive guide. Thank you!",
    "I agree with your points here.",
    "This changes how I think about this subject.",
    "Brilliant analysis and explanation.",
    "This is gold! Thanks for sharing."
]

def clear_all_data():
    """Delete all existing posts, comments, likes, and bookmarks"""
    print("Clearing all existing data...")

    with app.app_context():
        # Delete in correct order due to foreign key constraints
        Bookmark.query.delete()
        Follow.query.delete()
        PostMeta.query.delete()  # Delete post meta first

        # Delete posts (this will cascade to comments and likes)
        Post.query.delete()

        db.session.commit()
        print("All data cleared successfully!")

def create_posts_for_users():
    """Create posts for each user based on their topics"""
    print("Creating new posts for all users...")

    with app.app_context():
        created_posts = []

        for username, user_data in USER_TOPICS.items():
            user = User.query.filter_by(username=username).first()
            if not user:
                print(f"Warning: User {username} not found, skipping...")
                continue

            topic = user_data['topic']
            posts_data = user_data['posts']

            print(f"Creating {len(posts_data)} posts for {username} (Topic: {topic})")

            for post_data in posts_data:
                # Create post
                post = Post(
                    user_id=user.id,
                    title=post_data['title'],
                    content=post_data['content'],
                    is_public=post_data['public']
                )
                db.session.add(post)
                db.session.flush()  # Get post ID

                # Create post meta
                post_meta = PostMeta(
                    post_id=post.id,
                    topic=topic
                )
                db.session.add(post_meta)

                created_posts.append({
                    'post': post,
                    'user_id': user.id,
                    'is_public': post_data['public']
                })

        db.session.commit()
        print(f"Created {len(created_posts)} posts total!")
        return created_posts

def create_interactions(posts):
    """Create comments, likes, and bookmarks"""
    print("Creating interactions (comments, likes, bookmarks)...")

    with app.app_context():
        users = User.query.all()
        interactions_created = {'comments': 0, 'likes': 0, 'bookmarks': 0}

        for post_data in posts:
            post = post_data['post']
            post_user_id = post_data['user_id']
            # Create comments (20-50% chance per post)
            if random.random() < 0.35:
                num_comments = random.randint(1, 5)
                comment_authors = random.sample(users, min(num_comments, len(users)))

                for commenter in comment_authors:
                    if commenter.id != post_user_id:  # Don't comment on own posts
                        from app.models.comment import Comment  # Import here to avoid circular imports
                        comment = Comment(
                            post_id=post.id,
                            user_id=commenter.id,
                            text=random.choice(SAMPLE_COMMENTS)
                        )
                        db.session.add(comment)
                        interactions_created['comments'] += 1

            # Create likes (30-70% chance per post)
            if random.random() < 0.5:
                num_likes = random.randint(1, min(8, len(users)))
                like_authors = random.sample(users, num_likes)

                for liker in like_authors:
                    from app.models.like import Like  # Import here to avoid circular imports
                    # Check if like already exists
                    existing_like = Like.query.filter_by(post_id=post.id, user_id=liker.id).first()
                    if not existing_like:
                        like = Like(
                            post_id=post.id,
                            user_id=liker.id
                        )
                        db.session.add(like)
                        interactions_created['likes'] += 1

            # Create bookmarks (10-30% chance per post)
            if random.random() < 0.2:
                num_bookmarks = random.randint(1, min(4, len(users)))
                bookmark_authors = random.sample(users, num_bookmarks)

                for bookmarker in bookmark_authors:
                    # Check if bookmark already exists
                    existing_bookmark = Bookmark.query.filter_by(post_id=post.id, user_id=bookmarker.id).first()
                    if not existing_bookmark:
                        bookmark = Bookmark(
                            post_id=post.id,
                            user_id=bookmarker.id
                        )
                        db.session.add(bookmark)
                        interactions_created['bookmarks'] += 1

        db.session.commit()
        print(f"Created {interactions_created['comments']} comments, {interactions_created['likes']} likes, and {interactions_created['bookmarks']} bookmarks!")

def create_follow_relationships():
    """Create some follow relationships between users"""
    print("Creating follow relationships...")

    with app.app_context():
        users = User.query.all()
        follows_created = 0

        for user in users:
            # Each user follows 2-5 other users
            num_follows = random.randint(2, 5)
            potential_follows = [u for u in users if u.id != user.id]

            if len(potential_follows) >= num_follows:
                follows = random.sample(potential_follows, num_follows)

                for followed_user in follows:
                    # Check if follow relationship already exists
                    existing_follow = Follow.query.filter_by(
                        follower_id=user.id,
                        following_id=followed_user.id
                    ).first()

                    if not existing_follow:
                        follow = Follow(
                            follower_id=user.id,
                            following_id=followed_user.id
                        )
                        db.session.add(follow)
                        follows_created += 1

        db.session.commit()
        print(f"Created {follows_created} follow relationships!")

def main():
    """Main function to populate sample data"""
    print("Starting sample data population...")
    print("=" * 50)

    # Clear existing data
    clear_all_data()
    print()

    # Create new posts
    posts = create_posts_for_users()
    print()

    # Skip interactions creation since Comment and Like models don't exist
    print("Skipping interactions creation (models not implemented)")
    print()

    # Create follow relationships
    create_follow_relationships()
    print()

    print("=" * 50)
    print("Sample data population completed successfully!")
    print()
    print("Summary:")
    print(f"   - Users: {len(USER_TOPICS)}")
    print(f"   - Posts: {len(posts)}")
    print(f"   - Topics: {len(set(user_data['topic'] for user_data in USER_TOPICS.values()))}")
    print(f"   - Public posts: {len([p for p in posts if p['is_public']])}")
    print(f"   - Private posts: {len([p for p in posts if not p['is_public']])}")
    print("   - Comments/Likes: Not implemented (models missing)")
    print("   - Bookmarks/Follows: Created")
    print()
    print("Test accounts:")
    print("   Username: user1 - user10")
    print("   Password: 1234")
    print("   Email: user1@example.com - user10@example.com")

if __name__ == '__main__':
    main()