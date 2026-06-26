class User {
  constructor({ user_id, full_name, email, phone, role, created_at }) {
    this.userId    = user_id;
    this.fullName  = full_name;
    this.email     = email;
    this.phone     = phone;
    this.role      = role;
    this.createdAt = created_at;
  }
}

module.exports = User;
