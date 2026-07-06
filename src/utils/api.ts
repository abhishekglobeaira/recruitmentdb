import { Candidate, User } from '../types';

const API_BASE_URL = '/api';

export class CandidateAPI {
  static async getAllCandidates(): Promise<Candidate[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/candidates`);
      if (!response.ok) throw new Error('Failed to fetch candidates');
      return await response.json();
    } catch (error) {
      console.error('Error fetching candidates:', error);
      throw error;
    }
  }

  static async getCandidateById(id: string): Promise<Candidate> {
    try {
      const response = await fetch(`${API_BASE_URL}/candidates/${id}`);
      if (!response.ok) throw new Error('Candidate not found');
      return await response.json();
    } catch (error) {
      console.error('Error fetching candidate:', error);
      throw error;
    }
  }

  static async createCandidate(candidate: Candidate): Promise<Candidate> {
    try {
      const response = await fetch(`${API_BASE_URL}/candidates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(candidate),
      });
      if (!response.ok) throw new Error('Failed to create candidate');
      return await response.json();
    } catch (error) {
      console.error('Error creating candidate:', error);
      throw error;
    }
  }

  static async updateCandidate(id: string, candidate: Partial<Candidate>): Promise<Candidate> {
    try {
      const response = await fetch(`${API_BASE_URL}/candidates/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(candidate),
      });
      if (!response.ok) throw new Error('Failed to update candidate');
      return await response.json();
    } catch (error) {
      console.error('Error updating candidate:', error);
      throw error;
    }
  }

  static async deleteCandidate(id: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/candidates/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete candidate');
    } catch (error) {
      console.error('Error deleting candidate:', error);
      throw error;
    }
  }
}

export class UserAPI {
  static async getAllUsers(): Promise<User[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      if (!response.ok) throw new Error('Failed to fetch users');
      return await response.json();
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  static async getUserByEmail(email: string): Promise<User> {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(email)}`);
      if (!response.ok) throw new Error('User not found');
      return await response.json();
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  }

  static async createUser(user: User): Promise<User> {
    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(user),
      });
      if (!response.ok) throw new Error('Failed to create user');
      return await response.json();
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  static async updateUser(email: string, user: Partial<User>): Promise<User> {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(email)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(user),
      });
      if (!response.ok) throw new Error('Failed to update user');
      return await response.json();
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  static async deleteUser(email: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${encodeURIComponent(email)}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete user');
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }
}
