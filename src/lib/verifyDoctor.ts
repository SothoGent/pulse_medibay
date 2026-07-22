// This is for testing – will replace with real API call later
export async function verifyLicense(licenseNumber: string, fullName: string): Promise<{ valid: boolean; message?: string }> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 50));

  // For demo, accept any license that starts with "MCZ-" and has at least 5 digits
  const pattern = /^MCZ-\d{5,}$/;
  if (!pattern.test(licenseNumber)) {
    return { valid: false, message: 'License number must be in format MCZ-12345 (at least 5 digits)' };
  }

  // Optionally, we could check against a local list of valid licenses
  // but For now, we accept it.
  return { valid: true };
}