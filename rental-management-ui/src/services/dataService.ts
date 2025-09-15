import { documentsAPI, propertiesAPI, unitsAPI, tenantsAPI, maintenanceAPI } from './api';

// Data service that handles API calls with intelligent fallback
export class DataService {
  private static instance: DataService;
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  // Generic method to handle API calls with fallback
  private async fetchWithFallback<T>(
    apiCall: () => Promise<T>,
    fallbackData: T,
    cacheKey: string,
    useCache: boolean = true
  ): Promise<T> {
    try {
      // Check cache first
      if (useCache && this.cache.has(cacheKey)) {
        const cached = this.cache.get(cacheKey)!;
        if (Date.now() - cached.timestamp < cached.ttl) {
          console.log(`Using cached data for ${cacheKey}`);
          return cached.data;
        }
      }

      // Try API call
      console.log(`Fetching data from API for ${cacheKey}`);
      const data = await apiCall();
      
      // Cache successful API response
      this.cache.set(cacheKey, {
        data,
        timestamp: Date.now(),
        ttl: this.CACHE_TTL
      });
      
      return data;
    } catch (error) {
      console.warn(`API call failed for ${cacheKey}, using fallback data:`, error);
      
      // Try to get cached data as fallback
      if (this.cache.has(cacheKey)) {
        const cached = this.cache.get(cacheKey)!;
        console.log(`Using stale cached data for ${cacheKey}`);
        return cached.data;
      }
      
      // Use provided fallback data
      return fallbackData;
    }
  }

  // Documents
  async getDocuments(): Promise<any[]> {
    return this.fetchWithFallback(
      () => documentsAPI.getAll(),
      this.getMockDocuments(),
      'documents',
      true
    );
  }

  async createDocument(documentData: any): Promise<any> {
    try {
      const result = await documentsAPI.create(documentData);
      this.invalidateCache('documents');
      return result;
    } catch (error) {
      console.warn('API create failed, using local storage fallback:', error);
      return this.createDocumentLocally(documentData);
    }
  }

  async updateDocument(id: number, documentData: any): Promise<any> {
    try {
      const result = await documentsAPI.update(id, documentData);
      this.invalidateCache('documents');
      return result;
    } catch (error) {
      console.warn('API update failed, using local storage fallback:', error);
      return this.updateDocumentLocally(id, documentData);
    }
  }

  async deleteDocument(id: number): Promise<boolean> {
    try {
      const result = await documentsAPI.delete(id);
      this.invalidateCache('documents');
      return result;
    } catch (error) {
      console.warn('API delete failed, using local storage fallback:', error);
      return this.deleteDocumentLocally(id);
    }
  }

  // Properties
  async getProperties(): Promise<any[]> {
    return this.fetchWithFallback(
      () => propertiesAPI.getAll(),
      this.getMockProperties(),
      'properties',
      true
    );
  }

  // Units
  async getUnits(): Promise<any[]> {
    return this.fetchWithFallback(
      () => unitsAPI.getAll(),
      this.getMockUnits(),
      'units',
      true
    );
  }

  // Tenants
  async getTenants(): Promise<any[]> {
    return this.fetchWithFallback(
      () => tenantsAPI.getAll(),
      this.getMockTenants(),
      'tenants',
      true
    );
  }

  // Maintenance Requests
  async getMaintenanceRequests(): Promise<any[]> {
    return this.fetchWithFallback(
      () => maintenanceAPI.getAll(),
      this.getMockMaintenanceRequests(),
      'maintenance',
      true
    );
  }

  // Local storage fallback methods
  private createDocumentLocally(documentData: any): any {
    const documents = this.getLocalDocuments();
    const newDocument = {
      id: Date.now(),
      ...documentData,
      createdDate: new Date().toISOString(),
      isLocal: true // Flag to indicate this is local data
    };
    
    documents.unshift(newDocument);
    localStorage.setItem('mockDocuments', JSON.stringify(documents));
    this.invalidateCache('documents');
    
    return newDocument;
  }

  private updateDocumentLocally(id: number, documentData: any): any {
    const documents = this.getLocalDocuments();
    const index = documents.findIndex(doc => doc.id === id);
    
    if (index !== -1) {
      documents[index] = {
        ...documents[index],
        ...documentData,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem('mockDocuments', JSON.stringify(documents));
      this.invalidateCache('documents');
      return documents[index];
    }
    
    throw new Error('Document not found');
  }

  private deleteDocumentLocally(id: number): boolean {
    const documents = this.getLocalDocuments();
    const filtered = documents.filter(doc => doc.id !== id);
    
    if (filtered.length < documents.length) {
      localStorage.setItem('mockDocuments', JSON.stringify(filtered));
      this.invalidateCache('documents');
      return true;
    }
    
    return false;
  }

  private getLocalDocuments(): any[] {
    try {
      const stored = localStorage.getItem('mockDocuments');
      return stored ? JSON.parse(stored) : this.getMockDocuments();
    } catch {
      return this.getMockDocuments();
    }
  }

  // Cache management
  private invalidateCache(key: string): void {
    this.cache.delete(key);
  }

  clearCache(): void {
    this.cache.clear();
  }

  // Mock data generators (for development and fallback)
  private getMockDocuments(): any[] {
    return [
      {
        id: 1,
        title: 'Sample Lease Agreement',
        description: 'Standard residential lease agreement',
        documentType: 'lease_agreement',
        documentCategory: 'Lease Documents',
        status: 'active',
        filePath: '/uploads/documents/sample-lease-agreement.pdf',
        fileSize: 245760,
        fileType: 'application/pdf',
        createdDate: new Date().toISOString(),
        requiresSignature: true,
        isSigned: false,
        workflowStatus: 'pending_signature',
        property: { id: 1, name: 'Sunset Apartments' },
        unit: { id: 1, unitNumber: '101' },
        tenant: { id: 1, firstName: 'John', lastName: 'Doe' }
      }
      // Add more mock documents as needed
    ];
  }

  private getMockProperties(): any[] {
    return [
      { id: 1, name: 'Sunset Apartments', address: '123 Main St' },
      { id: 2, name: 'Garden View Complex', address: '456 Oak Ave' }
    ];
  }

  private getMockUnits(): any[] {
    return [
      { id: 1, unitNumber: '101', type: '2BR', propertyId: 1 },
      { id: 2, unitNumber: '102', type: '1BR', propertyId: 1 }
    ];
  }

  private getMockTenants(): any[] {
    return [
      { id: 1, firstName: 'John', lastName: 'Doe', email: 'john@example.com' },
      { id: 2, firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com' }
    ];
  }

  private getMockMaintenanceRequests(): any[] {
    return [
      { id: 1, title: 'Fix Leak', status: 'open', propertyId: 1 },
      { id: 2, title: 'Replace Light', status: 'completed', propertyId: 1 }
    ];
  }
}

// Export singleton instance
export const dataService = DataService.getInstance();
