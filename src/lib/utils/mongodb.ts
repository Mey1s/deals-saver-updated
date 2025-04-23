/**
 * Serializes MongoDB documents to plain JavaScript objects
 * This is needed because Next.js can't pass MongoDB ObjectId objects directly to client components
 */
export function serializeDocument<T>(doc: any): T {
  if (!doc) return doc;
  
  // Convert document to a plain object
  const plainObject = JSON.parse(
    JSON.stringify(doc, (key, value) => {
      // Convert Date objects to ISO strings
      if (value instanceof Date) {
        return value.toISOString();
      }
      return value;
    })
  );
  
  // Ensure _id is converted to string if it exists
  if (plainObject && plainObject._id) {
    plainObject._id = plainObject._id.toString();
  }
  
  return plainObject as T;
}

/**
 * Serializes an array of MongoDB documents to plain JavaScript objects
 */
export function serializeDocuments<T>(docs: any[]): T[] {
  if (!docs || !Array.isArray(docs)) return [];
  return docs.map(doc => serializeDocument<T>(doc));
} 