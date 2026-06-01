import StorageProvider, { IStorageProvider } from '../models/StorageProvider.model.js';

class StorageProviderRepository {
  async create(data: Partial<IStorageProvider>): Promise<IStorageProvider> {
    const provider = new StorageProvider(data);
    return provider.save();
  }

  async findById(id: string): Promise<IStorageProvider | null> {
    return StorageProvider.findById(id).select('+config.accessKeyId +config.secretAccessKey');
  }

  async findByProvider(provider: string): Promise<IStorageProvider | null> {
    return StorageProvider.findOne({ provider }).select('+config.accessKeyId +config.secretAccessKey');
  }

  async findActive(): Promise<IStorageProvider | null> {
    return StorageProvider.findOne({ isActive: true }).select('+config.accessKeyId +config.secretAccessKey');
  }

  async findAll(): Promise<IStorageProvider[]> {
    return StorageProvider.find({}).select('-config.accessKeyId -config.secretAccessKey');
  }

  async update(id: string, data: Partial<IStorageProvider>): Promise<IStorageProvider | null> {
    return StorageProvider.findByIdAndUpdate(id, { ...data, updatedAt: new Date() }, { new: true });
  }

  async activate(id: string): Promise<IStorageProvider | null> {
    await StorageProvider.updateMany({}, { isActive: false });
    return StorageProvider.findByIdAndUpdate(id, { isActive: true }, { new: true });
  }

  async deactivate(id: string): Promise<IStorageProvider | null> {
    return StorageProvider.findByIdAndUpdate(id, { isActive: false }, { new: true });
  }

  async updateConfig(id: string, config: any): Promise<IStorageProvider | null> {
    return StorageProvider.findByIdAndUpdate(id, { config }, { new: true }).select('+config.accessKeyId +config.secretAccessKey');
  }

  async updateLimits(id: string, limits: any): Promise<IStorageProvider | null> {
    return StorageProvider.findByIdAndUpdate(id, { limits }, { new: true });
  }

  async updateSettings(id: string, settings: any): Promise<IStorageProvider | null> {
    return StorageProvider.findByIdAndUpdate(id, { settings }, { new: true });
  }

  async testConnection(id: string): Promise<boolean> {
    const provider = await this.findById(id);
    return !!provider;
  }
}

export default new StorageProviderRepository();
