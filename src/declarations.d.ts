// This file contains global type declarations
declare module '*/TermsContent' {
  const TermsContent: React.ComponentType;
  export default TermsContent;
} 

// Minimal declaration to silence missing types for amazon-paapi
declare module 'amazon-paapi' {
  const amazonPaapi: any;
  export default amazonPaapi;
}