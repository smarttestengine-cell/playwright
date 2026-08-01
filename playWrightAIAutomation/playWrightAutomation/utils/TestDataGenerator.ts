/**
 * Test Data Generator Utility
 * Generates random and structured test data for automation scripts
 */

import * as crypto from 'crypto';

export class TestDataGenerator {
  
  /**
   * Generate a unique ID
   */
  static generateId(prefix: string = 'test'): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}_${timestamp}_${random}`;
  }

  /**
   * Generate a random email
   */
  static generateEmail(domain: string = 'testmail.com'): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `user_${timestamp}_${random}@${domain}`;
  }

  /**
   * Generate a random username
   */
  static generateUsername(prefix: string = 'user'): string {
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}_${random}`;
  }

  /**
   * Generate a random password
   */
  static generatePassword(length: number = 12): string {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*';
    const allChars = uppercase + lowercase + numbers + special;
    
    let password = '';
    // Ensure at least one of each type
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];
    
    // Fill the rest
    for (let i = password.length; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  /**
   * Generate a random first name
   */
  static generateFirstName(): string {
    const firstNames = [
      'James', 'John', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph',
      'Mary', 'Patricia', 'Jennifer', 'Linda', 'Elizabeth', 'Barbara', 'Susan', 'Jessica',
      'Sarah', 'Karen', 'Nancy', 'Lisa', 'Margaret', 'Betty', 'Sandra', 'Ashley'
    ];
    return firstNames[Math.floor(Math.random() * firstNames.length)];
  }

  /**
   * Generate a random last name
   */
  static generateLastName(): string {
    const lastNames = [
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
      'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
      'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson'
    ];
    return lastNames[Math.floor(Math.random() * lastNames.length)];
  }

  /**
   * Generate a full name
   */
  static generateFullName(): string {
    return `${this.generateFirstName()} ${this.generateLastName()}`;
  }

  /**
   * Generate a random phone number
   */
  static generatePhoneNumber(format: 'US' | 'UK' | 'IN' = 'US'): string {
    const randomDigits = (count: number) => 
      Array.from({ length: count }, () => Math.floor(Math.random() * 10)).join('');
    
    switch (format) {
      case 'US':
        return `+1${randomDigits(3)}${randomDigits(3)}${randomDigits(4)}`;
      case 'UK':
        return `+44${randomDigits(4)}${randomDigits(6)}`;
      case 'IN':
        return `+91${randomDigits(10)}`;
      default:
        return `+1${randomDigits(10)}`;
    }
  }

  /**
   * Generate a random address
   */
  static generateAddress(): {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  } {
    const streets = ['Main St', 'Oak Ave', 'Park Blvd', 'Cedar Ln', 'Elm Dr', 'Pine Rd'];
    const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'];
    const states = ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA'];
    const idx = Math.floor(Math.random() * cities.length);
    
    return {
      street: `${Math.floor(Math.random() * 9999) + 1} ${streets[Math.floor(Math.random() * streets.length)]}`,
      city: cities[idx],
      state: states[idx],
      zipCode: String(Math.floor(Math.random() * 90000) + 10000),
      country: 'USA'
    };
  }

  /**
   * Generate a random date
   */
  static generateDate(options?: {
    minYear?: number;
    maxYear?: number;
    format?: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD-MM-YYYY';
  }): string {
    const { minYear = 1970, maxYear = 2024, format = 'YYYY-MM-DD' } = options || {};
    
    const year = Math.floor(Math.random() * (maxYear - minYear + 1)) + minYear;
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;
    
    const pad = (n: number) => String(n).padStart(2, '0');
    
    switch (format) {
      case 'MM/DD/YYYY':
        return `${pad(month)}/${pad(day)}/${year}`;
      case 'DD-MM-YYYY':
        return `${pad(day)}-${pad(month)}-${year}`;
      default:
        return `${year}-${pad(month)}-${pad(day)}`;
    }
  }

  /**
   * Generate random credit card (for testing only - not real)
   */
  static generateCreditCard(): {
    number: string;
    expiry: string;
    cvv: string;
    name: string;
  } {
    // Test card numbers (not real)
    const testCards = [
      '4111111111111111', // Visa test
      '5500000000000004', // Mastercard test
      '340000000000009',  // Amex test
    ];
    
    const now = new Date();
    const expiryYear = now.getFullYear() + Math.floor(Math.random() * 5) + 1;
    const expiryMonth = Math.floor(Math.random() * 12) + 1;
    
    return {
      number: testCards[Math.floor(Math.random() * testCards.length)],
      expiry: `${String(expiryMonth).padStart(2, '0')}/${String(expiryYear).slice(-2)}`,
      cvv: String(Math.floor(Math.random() * 900) + 100),
      name: this.generateFullName().toUpperCase()
    };
  }

  /**
   * Generate a random company name
   */
  static generateCompanyName(): string {
    const prefixes = ['Global', 'United', 'National', 'American', 'First', 'Premier', 'Elite'];
    const suffixes = ['Solutions', 'Industries', 'Technologies', 'Services', 'Systems', 'Corp', 'Inc'];
    const words = ['Tech', 'Data', 'Cloud', 'Digital', 'Cyber', 'Smart', 'Net'];
    
    return `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${words[Math.floor(Math.random() * words.length)]} ${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
  }

  /**
   * Generate a random project name
   */
  static generateProjectName(): string {
    const adjectives = ['Blue', 'Red', 'Green', 'Alpha', 'Beta', 'Omega', 'Prime', 'Ultra'];
    const nouns = ['Phoenix', 'Eagle', 'Falcon', 'Tiger', 'Dragon', 'Storm', 'Thunder', 'Wave'];
    const timestamp = Date.now().toString().slice(-4);
    
    return `${adjectives[Math.floor(Math.random() * adjectives.length)]}${nouns[Math.floor(Math.random() * nouns.length)]}_${timestamp}`;
  }

  /**
   * Generate a random paragraph of text
   */
  static generateParagraph(sentenceCount: number = 3): string {
    const sentences = [
      'The quick brown fox jumps over the lazy dog.',
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      'Technology is rapidly evolving in the modern era.',
      'Quality assurance is essential for software development.',
      'Automated testing helps ensure application reliability.',
      'User experience is a key factor in product success.',
      'Data-driven decisions lead to better outcomes.',
      'Innovation drives progress in every industry.'
    ];
    
    const result: string[] = [];
    for (let i = 0; i < sentenceCount; i++) {
      result.push(sentences[Math.floor(Math.random() * sentences.length)]);
    }
    return result.join(' ');
  }

  /**
   * Generate user registration data
   */
  static generateUserData(): {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    phone: string;
    address: ReturnType<typeof TestDataGenerator.generateAddress>;
    dateOfBirth: string;
  } {
    const firstName = this.generateFirstName();
    const lastName = this.generateLastName();
    
    return {
      firstName,
      lastName,
      email: this.generateEmail(),
      username: this.generateUsername(),
      password: this.generatePassword(),
      phone: this.generatePhoneNumber(),
      address: this.generateAddress(),
      dateOfBirth: this.generateDate({ minYear: 1960, maxYear: 2000 })
    };
  }
}

// Export convenience functions
export const generateEmail = TestDataGenerator.generateEmail.bind(TestDataGenerator);
export const generatePassword = TestDataGenerator.generatePassword.bind(TestDataGenerator);
export const generateUsername = TestDataGenerator.generateUsername.bind(TestDataGenerator);
export const generateFullName = TestDataGenerator.generateFullName.bind(TestDataGenerator);
export const generatePhoneNumber = TestDataGenerator.generatePhoneNumber.bind(TestDataGenerator);
export const generateUserData = TestDataGenerator.generateUserData.bind(TestDataGenerator);
export const generateProjectName = TestDataGenerator.generateProjectName.bind(TestDataGenerator);
