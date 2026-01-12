// User Authentication ABI for Beauty Academy
// This file handles user registration, login, and session management

class AuthABI {
    constructor() {
        this.users = this.loadUsers();
        this.currentUser = this.loadCurrentUser();
        this.init();
    }

    // Initialize authentication system
    init() {
        // Create default admin user if no users exist
        if (this.users.length === 0) {
            this.createDefaultAdmin();
        }
        
        // Check for auto-login
        this.checkAutoLogin();
        
        // Check session validity
        this.checkSession();
        
        // Always remember users by default
        this.enablePersistentLogin();
    }

    // Load users from localStorage
    loadUsers() {
        const stored = localStorage.getItem('beauty_academy_users');
        return stored ? JSON.parse(stored) : [];
    }

    // Save users to localStorage
    saveUsers() {
        localStorage.setItem('beauty_academy_users', JSON.stringify(this.users));
    }

    // Load current user from localStorage
    loadCurrentUser() {
        const stored = localStorage.getItem('beauty_academy_current_user');
        return stored ? JSON.parse(stored) : null;
    }

    // Save current user to localStorage
    saveCurrentUser(user) {
        if (user) {
            user.sessionStart = Date.now();
            localStorage.setItem('beauty_academy_current_user', JSON.stringify(user));
        } else {
            localStorage.removeItem('beauty_academy_current_user');
        }
        this.currentUser = user;
    }

    // Create default admin user
    createDefaultAdmin() {
        const adminUser = {
            id: this.generateId(),
            fullName: 'Admin User',
            email: 'admin@beautyacademy.com',
            phone: '01000000000',
            password: this.hashPassword('admin123'),
            age: 25,
            role: 'admin',
            createdAt: new Date().toISOString(),
            isActive: true
        };
        
        this.users.push(adminUser);
        this.saveUsers();
    }

    // Generate unique ID
    generateId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Hash password (simple implementation for demo)
    hashPassword(password) {
        // In production, use proper hashing like bcrypt
        return btoa(password + '_beauty_salt');
    }

    // Verify password
    verifyPassword(password, hashedPassword) {
        return this.hashPassword(password) === hashedPassword;
    }

    // Register new user
    register(userData) {
        try {
            // Check if email already exists
            if (this.users.find(user => user.email === userData.email)) {
                return {
                    success: false,
                    message: 'البريد الإلكتروني مسجل بالفعل'
                };
            }

            // Check if phone already exists
            if (this.users.find(user => user.phone === userData.phone)) {
                return {
                    success: false,
                    message: 'رقم الهاتف مسجل بالفعل'
                };
            }

            // Create new user
            const newUser = {
                id: this.generateId(),
                fullName: userData.fullName,
                email: userData.email,
                phone: userData.phone,
                password: this.hashPassword(userData.password),
                age: userData.age,
                role: 'student',
                createdAt: new Date().toISOString(),
                isActive: true,
                courses: [],
                profile: {
                    newsletter: userData.newsletter === 'yes',
                    preferences: {}
                }
            };

            this.users.push(newUser);
            this.saveUsers();

            return {
                success: true,
                message: 'تم إنشاء الحساب بنجاح',
                user: {
                    id: newUser.id,
                    fullName: newUser.fullName,
                    email: newUser.email,
                    role: newUser.role
                }
            };
        } catch (error) {
            return {
                success: false,
                message: 'حدث خطأ أثناء إنشاء الحساب'
            };
        }
    }

    // Login user
    login(email, password, rememberMe = true) {
        try {
            const user = this.users.find(u => u.email === email && u.isActive);
            
            if (!user) {
                return {
                    success: false,
                    message: 'البريد الإلكتروني غير مسجل'
                };
            }

            if (!this.verifyPassword(password, user.password)) {
                return {
                    success: false,
                    message: 'كلمة المرور غير صحيحة'
                };
            }

            // Update last login
            user.lastLogin = new Date().toISOString();
            this.saveUsers();

            // Create session with persistent login by default
            const sessionUser = {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                sessionStart: Date.now(),
                rememberMe: true // Always true for persistent login
            };

            this.saveCurrentUser(sessionUser);

            // Always store remember me preference for persistent login
            localStorage.setItem('beauty_academy_remember_email', email);
            localStorage.setItem('beauty_academy_remember_me', 'true');

            return {
                success: true,
                message: 'تم تسجيل الدخول بنجاح',
                user: sessionUser
            };
        } catch (error) {
            return {
                success: false,
                message: 'حدث خطأ أثناء تسجيل الدخول'
            };
        }
    }

    // Logout user
    logout() {
        this.saveCurrentUser(null);
        return {
            success: true,
            message: 'تم تسجيل الخروج بنجاح'
        };
    }

    // Check session validity
    checkSession() {
        if (this.currentUser) {
            const sessionAge = Date.now() - this.currentUser.sessionStart;
            let maxSessionAge = 24 * 60 * 60 * 1000; // 24 hours
            
            // Extended session for remember me users (30 days)
            if (this.currentUser.rememberMe) {
                maxSessionAge = 30 * 24 * 60 * 60 * 1000;
            }

            if (sessionAge > maxSessionAge) {
                this.logout();
                return false;
            }
            return true;
        }
        return false;
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user is logged in
    isLoggedIn() {
        return this.currentUser !== null && this.checkSession();
    }

    // Update user profile
    updateProfile(userId, updateData) {
        try {
            const userIndex = this.users.findIndex(u => u.id === userId);
            if (userIndex === -1) {
                return {
                    success: false,
                    message: 'المستخدم غير موجود'
                };
            }

            // Update allowed fields
            const allowedFields = ['fullName', 'phone', 'age'];
            allowedFields.forEach(field => {
                if (updateData[field] !== undefined) {
                    this.users[userIndex][field] = updateData[field];
                }
            });

            // Update profile preferences
            if (updateData.profile) {
                this.users[userIndex].profile = {
                    ...this.users[userIndex].profile,
                    ...updateData.profile
                };
            }

            this.saveUsers();

            // Update current user if it's the same user
            if (this.currentUser && this.currentUser.id === userId) {
                this.currentUser.fullName = this.users[userIndex].fullName;
                this.currentUser.phone = this.users[userIndex].phone;
                this.saveCurrentUser(this.currentUser);
            }

            return {
                success: true,
                message: 'تم تحديث الملف الشخصي بنجاح'
            };
        } catch (error) {
            return {
                success: false,
                message: 'حدث خطأ أثناء تحديث الملف الشخصي'
            };
        }
    }

    // Change password
    changePassword(userId, currentPassword, newPassword) {
        try {
            const user = this.users.find(u => u.id === userId);
            if (!user) {
                return {
                    success: false,
                    message: 'المستخدم غير موجود'
                };
            }

            if (!this.verifyPassword(currentPassword, user.password)) {
                return {
                    success: false,
                    message: 'كلمة المرور الحالية غير صحيحة'
                };
            }

            user.password = this.hashPassword(newPassword);
            this.saveUsers();

            return {
                success: true,
                message: 'تم تغيير كلمة المرور بنجاح'
            };
        } catch (error) {
            return {
                success: false,
                message: 'حدث خطأ أثناء تغيير كلمة المرور'
            };
        }
    }

    // Enable persistent login for all users
    enablePersistentLogin() {
        // Set default remember me for all users
        localStorage.setItem('beauty_academy_persistent_login', 'true');
    }
    
    // Check for auto-login
    checkAutoLogin() {
        const rememberEmail = localStorage.getItem('beauty_academy_remember_email');
        const rememberMe = localStorage.getItem('beauty_academy_remember_me');
        const persistentLogin = localStorage.getItem('beauty_academy_persistent_login');
        
        // Auto-login if persistent login is enabled or remember me was set
        if ((rememberEmail && (rememberMe === 'true' || persistentLogin === 'true')) && !this.currentUser) {
            // Try to find user and auto-login
            const user = this.users.find(u => u.email === rememberEmail && u.isActive);
            if (user) {
                const sessionUser = {
                    id: user.id,
                    fullName: user.fullName,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    sessionStart: Date.now(),
                    rememberMe: true
                };
                this.saveCurrentUser(sessionUser);
                console.log('Auto-login successful for:', rememberEmail);
            }
        }
    }
    
    // Get remembered email
    getRememberedEmail() {
        return localStorage.getItem('beauty_academy_remember_email');
    }
    
    // Clear remembered data
    clearRememberedData() {
        localStorage.removeItem('beauty_academy_remember_email');
        localStorage.removeItem('beauty_academy_remember_me');
    }
    
    // Get user statistics (for admin)
    getUserStats() {
        if (!this.currentUser || this.currentUser.role !== 'admin') {
            return null;
        }

        return {
            totalUsers: this.users.length,
            activeUsers: this.users.filter(u => u.isActive).length,
            students: this.users.filter(u => u.role === 'student').length,
            admins: this.users.filter(u => u.role === 'admin').length,
            recentUsers: this.users.filter(u => {
                const createdDate = new Date(u.createdAt);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return createdDate > weekAgo;
            }).length
        };
    }
}

// Initialize global auth instance
window.authABI = new AuthABI();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthABI;
}
