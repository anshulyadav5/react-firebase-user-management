/**
 * User Model
 * Defines the structure and validation for user data in Firestore
 */

export class User {
  constructor(data = {}) {
    this.uid = data.uid || '';
    this.email = data.email || '';
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.displayName = data.displayName || '';
    this.photoURL = data.photoURL || '';
    this.phone = data.phone || '';
    this.bio = data.bio || '';
    this.role = data.role || 'user';
    this.isActive = data.isActive !== undefined ? data.isActive : true;
    this.emailVerified = data.emailVerified || false;
    this.lastLoginAt = data.lastLoginAt || null;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
    this.preferences = data.preferences || {
      theme: 'light',
      notifications: {
        email: true,
        push: true,
        marketing: false
      },
      privacy: {
        profileVisible: true,
        showEmail: false,
        showPhone: false
      }
    };
    this.stats = data.stats || {
      loginCount: 0,
      emailsSent: 0,
      profileViews: 0
    };
  }

  /**
   * Convert User instance to plain object for Firestore
   */
  toFirestore() {
    return {
      uid: this.uid,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      displayName: this.displayName,
      photoURL: this.photoURL,
      phone: this.phone,
      bio: this.bio,
      role: this.role,
      isActive: this.isActive,
      emailVerified: this.emailVerified,
      lastLoginAt: this.lastLoginAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      preferences: this.preferences,
      stats: this.stats
    };
  }

  /**
   * Create User instance from Firestore document
   */
  static fromFirestore(doc) {
    const data = doc.data();
    return new User({
      ...data,
      uid: doc.id,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
      lastLoginAt: data.lastLoginAt?.toDate() || null
    });
  }

  /**
   * Get user's full name
   */
  getFullName() {
    return `${this.firstName} ${this.lastName}`.trim() || this.displayName || this.email;
  }

  /**
   * Get user's initials for avatar
   */
  getInitials() {
    if (this.firstName && this.lastName) {
      return `${this.firstName.charAt(0)}${this.lastName.charAt(0)}`.toUpperCase();
    }
    if (this.displayName) {
      const names = this.displayName.split(' ');
      return names.length > 1 
        ? `${names[0].charAt(0)}${names[names.length - 1].charAt(0)}`.toUpperCase()
        : names[0].charAt(0).toUpperCase();
    }
    return this.email.charAt(0).toUpperCase();
  }

  /**
   * Validate user data
   */
  validate() {
    const errors = [];

    if (!this.email || !this.isValidEmail(this.email)) {
      errors.push('Valid email is required');
    }

    if (this.firstName && this.firstName.length < 2) {
      errors.push('First name must be at least 2 characters');
    }

    if (this.lastName && this.lastName.length < 2) {
      errors.push('Last name must be at least 2 characters');
    }

    if (this.phone && !this.isValidPhone(this.phone)) {
      errors.push('Invalid phone number format');
    }

    if (this.bio && this.bio.length > 500) {
      errors.push('Bio must be less than 500 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Email validation helper
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Phone validation helper
   */
  isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  }

  /**
   * Update user stats
   */
  incrementLoginCount() {
    this.stats.loginCount += 1;
    this.lastLoginAt = new Date();
    this.updatedAt = new Date();
  }

  incrementEmailsSent() {
    this.stats.emailsSent += 1;
    this.updatedAt = new Date();
  }

  incrementProfileViews() {
    this.stats.profileViews += 1;
    this.updatedAt = new Date();
  }

  /**
   * Update preferences
   */
  updatePreferences(newPreferences) {
    this.preferences = { ...this.preferences, ...newPreferences };
    this.updatedAt = new Date();
  }
}

export default User;