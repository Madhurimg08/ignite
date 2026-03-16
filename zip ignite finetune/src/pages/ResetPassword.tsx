import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Mail, Phone, MapPin, ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Footer from "@/components/Footer";
import LoadingOverlay from "@/components/LoadingOverlay";
import { toast } from "@/hooks/use-toast";
import { useUserDetailsQuery } from '@/hooks/useUserDetailsQuery';
import { verifyUserDetails } from '@/services/userService';
import { getApiBaseUrlSync } from '@/utils/config';

interface FormDataState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  securityQuestion: string;
  securityAnswer: string;
  userImage: string;
  userID?: string;
}

const ResetPassword = () => {
  const navigate = useNavigate();
  const userRole = sessionStorage.getItem("userTypeName");
  const [isLoading, setIsLoading] = useState(false);
const [isReloading, setIsReloading] = useState(false);
const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);

  const userId = sessionStorage.getItem('userID');
  const token = sessionStorage.getItem('authToken');
  const userDetailsQuery = useUserDetailsQuery({
    userId,
    token,
    enabled: false
  });

const handleToggleHeader = () => {
  setIsHeaderCollapsed(!isHeaderCollapsed);
};
useEffect(() => {
    const handleBackButton = (event: PopStateEvent) => {
      // Prevent default back navigation
      event.preventDefault();
      
      // Show loading state
      setIsReloading(true);
      
      // Reload current page
      const timer = setTimeout(() => {
        window.location.reload();
      }, 500);
      
      return () => clearTimeout(timer);
    };
    
    // Add initial history entry
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handleBackButton);
  
    return () => {
      window.removeEventListener('popstate', handleBackButton);
    };
  }, []);

  const [profileImage, setProfileImage] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<FormDataState>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    securityQuestion: "",
    securityAnswer: "",
    userImage: "",
  });
const [selectedFile, setSelectedFile] = useState<File | null>(null);
const [isImageLoading, setIsImageLoading] = useState(true);
const isDefaultImage = (imagePath: string | null | undefined): boolean => {
  if (!imagePath) return true;
  const defaultImages = ['profile.png', 'default.png', 'avatar.png'];
  return defaultImages.some(img => imagePath.toLowerCase().includes(img.toLowerCase()));
};
const getProfileImageUrl = (imagePath: string | null): string | null => {
  // Return null for empty string, single space, or null
  if (!imagePath || imagePath.trim() === '' || imagePath.trim() === ' ') {
    return null;
  }
  
  const trimmedPath = imagePath.trim();
  
  // Check for the exact base URL patterns without any additional path
  if (trimmedPath === 'https://oxford-uat.excelindia.com/OUPI_RootRepository' || 
      trimmedPath === 'https://oxford-uat.excelindia.com/OUPI_RootRepository/' ||
      trimmedPath === 'https://oxfordignite.co.in/OA_RootRepository' ||
      trimmedPath === 'https://oxfordignite.co.in/OA_RootRepository/') {
    return null;
  }
  
  // Check if the path ends with just the base repository (no actual image file)
  if (trimmedPath.endsWith('/OUPI_RootRepository') || 
      trimmedPath.endsWith('/OA_RootRepository') ||
      trimmedPath.endsWith('/OUPI_RootRepository/') ||
      trimmedPath.endsWith('/OA_RootRepository/')) {
    return null;
  }
  
  // Check for default images
  if (isDefaultImage(imagePath)) {
    return null;
  }
  
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }
  
  // If it's just a filename, construct the full URL
  const baseUrl = getApiBaseUrlSync();
  
  // Check if the path already includes the base URL to avoid duplication
  if (imagePath.includes(baseUrl)) {
    return imagePath;
  }
  
  // Handle different path formats
  if (imagePath.startsWith('uploads/') || imagePath.startsWith('/uploads/')) {
    return `${baseUrl}/oxfordigniteservice${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  }
  
  return `${baseUrl}/oxfordigniteservice/uploads/${imagePath}`;
};
  console.log("Initial formData:", formData);

  // Get user ID from session storage and store in form data
  useEffect(() => {
    const userId = sessionStorage.getItem("userID");
    if (userId) {
      setFormData(prev => ({
        ...prev,
        userID: userId
      }));

    }
  }, []);

  useEffect(() => {
    setIsImageLoading(false);
  }, []);

  // Removed fetchUserDetails call to prevent auto-population of form fields
  // useEffect(() => {
  //   fetchUserDetails();
  // }, []);

  // Validation errors state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showValidationErrorDialog, setShowValidationErrorDialog] = useState(false);
  const [validationErrorMessage, setValidationErrorMessage] = useState("");
  const [fieldToFocus, setFieldToFocus] = useState<string>("");
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Helper: validate a single field
  const validateField = (name: string, value: string) => {
    let error = "";
    switch (name) {
      case "firstName":
        // First name is now mandatory
        if (!value.trim()) error = "First name is required.";
        else if (value.trim().length < 2) error = "First name must be at least 2 characters.";
        else if (value.trim().length > 60) error = "First name cannot exceed 60 characters.";
        break;
      case "lastName":
        // Add validation for last name length
        if (value.trim() && value.trim().length > 60) error = "Last name cannot exceed 60 characters.";
        break;
      case "email":
        // Optional: only validate if filled
        if (value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Invalid email format.";
        break;
      case "phone":
        // Optional: only validate if filled
        if (value.trim()) {
          // Remove all non-digit characters except +
          const cleanPhone = value.replace(/[^\d+]/g, "");
          
          console.log("Phone validation debug:", { original: value, cleanPhone });
          
          // Case 1: Indian format - 10 digits starting with 6,7,8,9 (no country code)
          // Case 2: International format - +country_code + exactly 10 digits
          const isValidIndian = /^[9876]\d{9}$/.test(cleanPhone);
          const isValidInternational = /^\+\d{1,3}\d{10}$/.test(cleanPhone);
          
          console.log("Phone validation results:", { isValidIndian, isValidInternational });
          
          // Additional check: ensure total length is correct for international format
          const isInternationalLengthValid = cleanPhone.match(/^\+(\d{1,3})(\d{10})$/);
          console.log("International length check:", isInternationalLengthValid);
          
          if (!isValidIndian && !isValidInternational) {
            error = "Phone number must be valid (e.g., 9876543210 or +(91)1234567890)";
          }
        }
        break;
      case "address":
        // Optional: only validate if filled
        if (value.trim() && value.trim().length < 10) error = "Address must be at least 10 characters.";
        break;
      case "securityQuestion":
        if (!value.trim()) error = "Security question is required.";
        break;
      case "securityAnswer":
        if (!value.trim()) error = "Security answer is required.";
        break;
      default:
        break;
    }
    return error;
  };

  // Validate all fields and show error dialog with field focus
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    // Check mandatory fields in order and show first error found
    if (!formData.firstName.trim()) {
      setValidationErrorMessage("Please enter your user name.");
      setFieldToFocus("firstName");
      setShowValidationErrorDialog(true);
      return false;
    }
    
    if (formData.firstName.trim().length < 2) {
      setValidationErrorMessage("First name must be at least 2 characters.");
      setFieldToFocus("firstName");
      setShowValidationErrorDialog(true);
      return false;
    }
    
    if (formData.firstName.trim().length > 60) {
      setValidationErrorMessage("First name cannot exceed 60 characters.");
      setFieldToFocus("firstName");
      setShowValidationErrorDialog(true);
      return false;
    }
    
    if (formData.lastName.trim() && formData.lastName.trim().length > 60) {
      setValidationErrorMessage("Last name cannot exceed 60 characters. Please enter a shorter last name.");
      setFieldToFocus("lastName");
      setShowValidationErrorDialog(true);
      return false;
    }
    
    if (!formData.securityQuestion) {
      setValidationErrorMessage("Security question is required. Please select a security question.");
      setFieldToFocus("securityQuestion");
      setShowValidationErrorDialog(true);
      return false;
    }
    
    if (!formData.securityAnswer.trim()) {
      setValidationErrorMessage("Security answer is required. Please provide an answer to your security question.");
      setFieldToFocus("securityAnswer");
      setShowValidationErrorDialog(true);
      return false;
    }
    
    // Optional fields validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setValidationErrorMessage("Invalid email format. Please enter a valid email address.");
      setFieldToFocus("email");
      setShowValidationErrorDialog(true);
      return false;
    }
    
    if (formData.phone) {
      // Remove all non-digit characters except +
      const cleanPhone = formData.phone.replace(/[^\d+]/g, "");
      
      // Case 1: Indian format - 10 digits starting with 6,7,8,9 (no country code)
      // Case 2: International format - +country_code + exactly 10 digits
      const isValidIndian = /^[9876]\d{9}$/.test(cleanPhone);
      const isValidInternational = /^\+\d{1,3}\d{10}$/.test(cleanPhone);
      
      if (!isValidIndian && !isValidInternational) {
        setValidationErrorMessage("Phone number must be valid (e.g., 9876543210 or +(91)1234567890). Please enter a valid phone number.");
        setFieldToFocus("phone");
        setShowValidationErrorDialog(true);
        return false;
      }
    }
    
    if (formData.address && formData.address.trim().length < 10) {
      setValidationErrorMessage("Address must be at least 10 characters. Please enter a complete address.");
      setFieldToFocus("address");
      setShowValidationErrorDialog(true);
      return false;
    }
    
    // Validate all other fields for completeness
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key as keyof typeof formData]);
      if (error) newErrors[key] = error;
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Update form and clear field error on change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Validate phone number in real-time
    if (name === 'phone') {
      const error = validateField('phone', value);
      if (error) {
        setErrors((prev) => ({ ...prev, phone: error }));
      } else if (errors.phone) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.phone;
          return newErrors;
        });
      }
    } else {
      // Clear error for this field immediately
      if (errors[name]) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
    }
  };

  // Update security question dropdown and clear error
  const handleSecurityQuestionChange = (value: string) => {
    setFormData({ ...formData, securityQuestion: value });
    // Clear error for this field immediately
    if (errors.securityQuestion) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.securityQuestion;
        return newErrors;
      });
    }
    // Clear security answer when question changes
    if (formData.securityAnswer) {
      setFormData(prev => ({ ...prev, securityAnswer: '' }));
    }
    // Clear security answer error
    if (errors.securityAnswer) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.securityAnswer;
        return newErrors;
      });
    }
  };

  // Handle security answer input with validation
  const handleSecurityAnswerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    
    // Check if security question is selected
    if (!formData.securityQuestion || formData.securityQuestion.trim() === '') {
      setErrors((prev) => ({
        ...prev,
        securityAnswer: "Please select a security question first"
      }));
      return;
    }
    
    // Clear error if question is selected
    if (errors.securityAnswer) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.securityAnswer;
        return newErrors;
      });
    }
    
    setFormData({ ...formData, securityAnswer: value });
  };
   
const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  // File type validation
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    toast({
      title: "Invalid file format",
      description: "Please upload only JPG, PNG, or GIF images.",
      variant: "destructive",
    });
    return;
  }

  // File size validation (2MB max)
  if (file.size > 2 * 1024 * 1024) {
    toast({
      title: "File too large",
      description: "Please select an image smaller than 2MB.",
      variant: "destructive",
    });
    return;
  }

  // Create a preview URL for the image
  const imageUrl = URL.createObjectURL(file);
  
  // Update state with the new image
   setProfileImage(imageUrl);
  setFormData(prev => ({
    ...prev,
    userImage: imageUrl
  }));


  // Store the file reference for later upload
  setSelectedFile(file);
  setFileInputKey(prev => prev + 1);

};

const handleSave = async () => {
  try {
    setIsSaving(true);
    
    // Validate form first
    if (!validateForm()) {
      setIsSaving(false);
      return;
    }

    // Call UserDetails API to verify security question and answer
    let userData: any;
    try {
      userData = await verifyUserDetails({
        userName: formData.firstName.trim(),
        schoolCode: '',
        includeOrganization: false,
        securityQuestion: formData.securityQuestion.trim(),
        securityAnswer: formData.securityAnswer.trim()
      });
    } catch (e) {
      throw new Error('User verification failed. Please check your details and try again.');
    }
    
    // Check API response status codes
    if (userData.status === 'U002') {
      throw new Error('Invalid user');
    }
    
    if (userData.status === 'S002') {
      throw new Error('Invalid security question/answer');
    }
    
    if (userData.status === 'U003') {
      throw new Error('Invalid security question/answer');
    }
    
    if (userData.status === 'S001') {
      // Success - proceed to new password page
      // Handle both array and object response formats
      let user = userData;
      if (Array.isArray(userData.data) && userData.data.length > 0) {
        user = userData.data[0];
      } else if (userData.data) {
        user = userData.data;
      }
      
      console.log('User data from API:', user); // Debug log
      
      // Store user data for password reset
      const userIdToStore = user.UserId?.toString() || user.userID?.toString() || user.userId?.toString() || '';
      const secretQuestionToStore = user.SecreatQuestion || user.securityQuestion || '';
      const hintAnswerToStore = user.SecretAnswer || user.hintAnswer || '';
      
      // Debug: Log what's being stored
      console.log('ResetPassword - Storing in sessionStorage:');
      console.log('userIdToStore:', userIdToStore);
      console.log('secretQuestionToStore:', secretQuestionToStore);
      console.log('hintAnswerToStore:', hintAnswerToStore);
      console.log('Full user object:', user);
      
      sessionStorage.setItem('resetPasswordUserId', userIdToStore);
      sessionStorage.setItem('resetPasswordUsername', formData.firstName.trim());
      sessionStorage.setItem('resetPasswordSecretQuestion', secretQuestionToStore);
      sessionStorage.setItem('resetPasswordHintAnswer', hintAnswerToStore);
      
      // Navigate to new password page
      navigate('/new-password');
    } else {
      throw new Error('Unexpected response from server');
    }

  } catch (error) {
    console.error("Error verifying user details:", error);
    setErrorMessage(error instanceof Error ? error.message : "Failed to verify user details. Please try again.");
    setShowErrorDialog(true);
  } finally {
    setIsSaving(false);
  }
};
const handleLogout = () => {
  sessionStorage.clear();
  localStorage.removeItem("userRole");
  navigate("/");
};

const handleBackToLogin = () => {
  navigate("/");
};
  return (
    <div className="min-h-screen flex flex-col xs-mobile:overflow-x-hidden">
          <LoadingOverlay isLoading={isReloading} message="Reloading..." />
      <Header 
        onLogout={handleLogout} 
        isHeaderCollapsed={isHeaderCollapsed}
        onToggleHeader={handleToggleHeader}
      />
      <div className="container max-w-4xl mx-auto p-2 xs-mobile:p-1 sm-mobile:p-1.5 tablet:p-2 space-y-2 flex-1" style={{paddingTop: '80px'}}>
      
        <Card className="responsive-card"> 
             <CardHeader className="xs-mobile:p-4 sm-mobile:p-5 tablet:p-6">
            <CardTitle className="text-xl xs-mobile:text-lg sm-mobile:text-xl font-bold flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackToLogin}
                className="group relative mr-3 w-10 h-10 xs-mobile:w-8 xs-mobile:h-8 sm-mobile:w-9 sm-mobile:h-9 bg-white text-blue-500 rounded-full flex items-center justify-center p-0 hover:bg-blue-500 border-2 border-blue-500 transition-all duration-200"
                title="Back to Login"
              >
                <ArrowLeft className="w-5 h-5 xs-mobile:w-4 xs-mobile:h-4 sm-mobile:w-4.5 sm-mobile:h-4.5 transition-transform duration-200 group-hover:scale-110" />
                
              </Button>
              <span className="xs-mobile:text-base">Reset Password</span>
            </CardTitle>
          </CardHeader> 
          <CardContent className="space-y-4 xs-mobile:p-4 sm-mobile:p-5 tablet:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xs-mobile:gap-3 sm-mobile:gap-3.5">
              <div className="space-y-2 xs-mobile:space-y-1">
                <Label htmlFor="firstName" className="text-sm xs-mobile:text-xs " style={{fontWeight: '600'}}>User Name <span className="text-destructive">*</span></Label>
                 
                <Input
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  maxLength={60}
                  className="xs-mobile:min-h-[2.5rem] sm-mobile:min-h-[2.75rem]"
                  placeholder="Enter Valid User Name"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                />
                {errors.firstName && (
                  <p className="text-sm xs-mobile:text-xs text-destructive">{errors.firstName}</p>
                )}
              </div>
             </div>
          </CardContent>
        </Card>
        <Card className="responsive-card">
          <CardHeader className="xs-mobile:p-4 sm-mobile:p-5 tablet:p-6">
            <CardTitle className="text-lg xs-mobile:text-base sm-mobile:text-lg">Password Reset</CardTitle>
            <CardDescription className="text-sm xs-mobile:text-xs">Reset Password using security question</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 xs-mobile:p-4 sm-mobile:p-5 tablet:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xs-mobile:gap-3 sm-mobile:gap-3.5">
              <div className="space-y-2 xs-mobile:space-y-1">
                <Label htmlFor="securityQuestion" className="text-sm xs-mobile:text-xs" style={{fontWeight: '600'}}>
                  Select Security Question <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.securityQuestion}
                  onValueChange={handleSecurityQuestionChange}

                >
                  <SelectTrigger id="securityQuestion">
                    <SelectValue placeholder="Select Security Question" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Your favorite color?" className="xs-mobile:text-xs">
                      Your favorite color?
                    </SelectItem>
                    <SelectItem value="What was your first pet?" className="xs-mobile:text-xs">
                      What was your first pet?
                    </SelectItem>
                    <SelectItem value="What is your library card number?" className="xs-mobile:text-xs">
                      What is your library card number?
                    </SelectItem>
                    <SelectItem value="What is your mother's maiden name?" className="xs-mobile:text-xs">
                      What is your mother's maiden name?
                    </SelectItem>
                    <SelectItem value="What was the name of your first pet?" className="xs-mobile:text-xs">
                      What was the name of your first pet?
                    </SelectItem>
                    <SelectItem value="What city were you born in?" className="xs-mobile:text-xs">
                      What city were you born in?
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.securityQuestion && (
                  <p className="text-sm xs-mobile:text-xs text-destructive">{errors.securityQuestion}</p>
                )}
              </div>

              <div className="space-y-2 xs-mobile:space-y-1">
                <Label htmlFor="securityAnswer" className="text-sm xs-mobile:text-xs" style={{fontWeight: '600'}}>
                  Enter Security Answer  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="securityAnswer"
                  name="securityAnswer"
                  value={formData.securityAnswer}
                  onChange={handleSecurityAnswerChange}
                  placeholder="Type your security answer"
                  className="xs-mobile:min-h-[2.5rem] sm-mobile:min-h-[2.75rem]"
                  disabled={!formData.securityQuestion || formData.securityQuestion.trim() === ''}
                  autoComplete="new-password"
                  autoCorrect="off"
                  spellCheck={false}
                />
                {errors.securityAnswer && (
                  <p className="text-sm xs-mobile:text-xs text-destructive">{errors.securityAnswer}</p>
                )}
              </div>
            </div>
            <p className="text-sm xs-mobile:text-xs text-muted-foreground">
              Fields marked with '<span className="text-destructive">*</span>' are mandatory
            </p>
          </CardContent>
        </Card>

        <Separator />

       <div className="flex justify-end gap-4 pb-8 xs-mobile:gap-2 sm-mobile:gap-3 xs-mobile:pb-4 sm-mobile:pb-6">
          <Button 
            variant="outline" 
            onClick={() => navigate('/')}
            className="responsive-button xs-mobile:text-xs sm-mobile:text-sm xs-mobile:min-h-[2.5rem] sm-mobile:min-h-[2.75rem]"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            className="responsive-button xs-mobile:text-xs sm-mobile:text-sm xs-mobile:min-h-[2.5rem] sm-mobile:min-h-[2.75rem]"
          >
            Continue
          </Button>
         </div> 
      </div>
      
      {/* Validation Error Dialog */}
      {showValidationErrorDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 xs-mobile:p-2">
          <div className="responsive-modal bg-white rounded-lg max-w-md w-full p-6 xs-mobile:p-4 sm-mobile:p-5 shadow-2xl">
            <div className="text-center">
              <div className="mb-4 xs-mobile:mb-3">
                <div className="mx-auto flex items-center justify-center h-12 w-12 xs-mobile:h-10 xs-mobile:w-10 rounded-full bg-red-100">
                  <svg className="h-6 w-6 xs-mobile:h-5 xs-mobile:w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </div>
              </div>
              <h3 className="text-lg xs-mobile:text-base text-gray-900 mb-2 xs-mobile:mb-1" style={{fontWeight: '600'}}>{validationErrorMessage}</h3>
              <div className="flex justify-center gap-4 xs-mobile:gap-2">
                <Button
                  onClick={() => {
                    setShowValidationErrorDialog(false);
                    // Focus on the specific field that has error
                    setTimeout(() => {
                      const fieldElement = document.getElementById(fieldToFocus);
                      if (fieldElement) {
                        fieldElement.focus();
                      }
                    }, 100);
                  }}
                  className="responsive-button xs-mobile:text-xs sm-mobile:text-sm"
                >
                  OK
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Error Dialog */}
      {showErrorDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 xs-mobile:p-2">
          <div className="responsive-modal bg-white rounded-lg max-w-md w-full p-6 xs-mobile:p-4 sm-mobile:p-5 shadow-2xl">
            <div className="text-center">
              <div className="mb-4 xs-mobile:mb-3">
                <div className="mx-auto flex items-center justify-center h-12 w-12 xs-mobile:h-10 xs-mobile:w-10 rounded-full bg-red-100">
                  <svg className="h-6 w-6 xs-mobile:h-5 xs-mobile:w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </div>
              </div>
              <h3 className="text-lg xs-mobile:text-base text-gray-900 mb-2 xs-mobile:mb-1" style={{fontWeight: '600'}}>Error</h3>
              <p className="text-sm xs-mobile:text-xs text-gray-500 mb-6 xs-mobile:mb-4">{errorMessage}</p>
              <div className="flex justify-center gap-4 xs-mobile:gap-2">
                <Button
                  onClick={() => setShowErrorDialog(false)}
                  className="responsive-button xs-mobile:text-xs sm-mobile:text-sm"
                >
                  OK
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default ResetPassword;
