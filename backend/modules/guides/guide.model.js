class Guide {
  constructor({ guide_id, full_name, languages, experience_years, destination_id, contact_email }) {
    this.guideId         = guide_id;
    this.fullName        = full_name;
    this.languages       = languages;
    this.experienceYears = experience_years;
    this.destinationId   = destination_id;
    this.contactEmail    = contact_email;
  }
}

module.exports = Guide;
