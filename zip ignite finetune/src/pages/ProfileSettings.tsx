import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Mail, Phone, MapPin, Image as ImageIcon } from "lucide-react";
import { CheckCircle} from "lucide-react";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Footer from "@/components/Footer";
import LoadingOverlay from "@/components/LoadingOverlay";
import { toast } from "@/hooks/use-toast";
import { useUserDetailsQuery } from '@/hooks/useUserDetailsQuery';
import { updateUserDetails } from "@/services/userService";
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

const ProfileSettings = () => {
  const navigate = useNavigate();
  const userRole = sessionStorage.getItem("userTypeName") || localStorage.getItem("userRole");
  
  // Check if user is authenticated, if not redirect to login
  useEffect(() => {
    const userRole = sessionStorage.getItem("userTypeName");
    const loginResponse = sessionStorage.getItem("loginResponse");
    const authToken = sessionStorage.getItem("authToken");
    
    // User is considered authenticated if they have completed login flow
    if (!userRole || !loginResponse || !authToken) {
      console.log("ProfileSettings: Incomplete authentication, redirecting to login");
      navigate("/");
      return;
    }
    
    console.log("ProfileSettings: User authenticated with role:", userRole);
  }, [navigate]);
const [isReloading, setIsReloading] = useState(false);
const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);

const handleToggleHeader = () => {
  setIsHeaderCollapsed(!isHeaderCollapsed);
};
useEffect(() => {
  const handleBackButton = (event: PopStateEvent) => {
    event.preventDefault();
    setIsReloading(true);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };
  window.history.pushState(null, '', window.location.href);
  window.addEventListener('popstate', handleBackButton);
  
  return () => {
    window.removeEventListener('popstate', handleBackButton);
  };
}, []);

  const [profileImage, setProfileImage] = useState<string>(
    sessionStorage.getItem("userImage") || ""
  );
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [cameraInputKey, setCameraInputKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<FormDataState>({
    firstName: (() => {
      const firstName = sessionStorage.getItem("firstName");
      return firstName || "";
    })(),
    lastName: (() => {
      const lastName = sessionStorage.getItem("lastName");
      console.log("LastName from session storage:", lastName, "Type:", typeof lastName, "Length:", lastName?.length);
      return lastName || "";
    })(),
    email: (() => {
      const email = sessionStorage.getItem("email");
      console.log("ProfileSettings: Email from session storage:", email, "Type:", typeof email, "Length:", email?.length);
      return email || "";
    })(),
    phone: (() => {
      const phone = sessionStorage.getItem("mobileNUM");
      console.log("Phone from session storage:", phone, "Type:", typeof phone, "Length:", phone?.length);
      return phone || "";
    })(),
    address: (() => {
      const address = sessionStorage.getItem("address");
      console.log("Address from session storage:", address);
      return address || "";
    })(),
    securityQuestion: (() => {
      const secretQuestion = sessionStorage.getItem("secretQuestion");
      console.log("Security question from session storage:", secretQuestion);
      return secretQuestion || "";
    })(),
    securityAnswer: (() => {
      const hintAnswer = sessionStorage.getItem("hintAnswer");
      console.log("Security answer from session storage:", hintAnswer);
      return hintAnswer || "";
    })(),
    userImage: (() => {
      const userImage = sessionStorage.getItem("userImage");
      return userImage || "profile.png";
    })(),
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
  
  // Handle blob URLs (created from local file selection/camera capture)
  if (imagePath.startsWith('blob:')) {
    return imagePath;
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
  
  // If it's already a full URL (but not blob), return as is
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

  const userDetailsQuery = useUserDetailsQuery();

  useEffect(() => {
    if (userDetailsQuery.isLoading) {
      setIsImageLoading(true);
      return;
    }

    const userData = userDetailsQuery.data;
    if (userData) {
      setFormData(prev => ({
        ...prev,
        firstName: userData.firstName || prev.firstName,
        lastName: userData.lastName || prev.lastName,
        email: userData.email || prev.email,
        phone: userData.phoneNumber || userData.mobileNUM || prev.phone,
        address: userData.address || userData.addressLine1 || prev.address,
        securityQuestion: userData.securityQuestion || userData.secreatQuestion || prev.securityQuestion,
        securityAnswer: userData.securityAnswer || userData.hintAnswer || prev.securityAnswer,
        userImage: userData.photo1 || prev.userImage
      }));

      if (userData.photo1) {
        setProfileImage(userData.photo1);
      }
    }

    if (userDetailsQuery.isError) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load user details. Please try again.",
      });
    }

    setIsImageLoading(false);
  }, [userDetailsQuery.data, userDetailsQuery.isError, userDetailsQuery.isLoading, toast]);

  // Validation errors state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showValidationErrorDialog, setShowValidationErrorDialog] = useState(false);
  const [validationErrorMessage, setValidationErrorMessage] = useState("");
  const [fieldToFocus, setFieldToFocus] = useState<string>("");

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
        if (value.trim() && value.trim().length < 5) error = "Address must be at least 5 characters.";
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
      setValidationErrorMessage("First name is required. Please enter your first name.");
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
    if (formData.email && !/^[a-zA-Z0-9._%+-]+@(gmail\.com|[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/.test(formData.email)) {
      setValidationErrorMessage("Please use a valid email address (e.g., user@gmail.com).");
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
    
    if (formData.address && formData.address.trim().length < 5) {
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

  processImageFile(file);
};

const [showCameraPreview, setShowCameraPreview] = useState(false);
const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
const videoRef = useRef<HTMLVideoElement>(null);

const handleCameraCapture = async () => {
  try {
    // Try to access camera directly using MediaDevices API first
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      setCameraStream(stream);
      setShowCameraPreview(true);
      
      // Set video stream after a short delay to ensure the element is rendered
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
      
      return;
    }
  } catch (error) {
    console.log('Camera API not available, falling back to file input:', error);
  }
  
  // Fallback to file input with capture attribute
  if (cameraInputRef.current) {
    // Clear any existing value to ensure onChange triggers
    cameraInputRef.current.value = '';
    cameraInputRef.current.click();
  }
};

const capturePhoto = () => {
  if (!videoRef.current || !cameraStream) return;
  
  // Create canvas to capture image
  const canvas = document.createElement('canvas');
  canvas.width = videoRef.current.videoWidth;
  canvas.height = videoRef.current.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx?.drawImage(videoRef.current, 0, 0);
  
  // Convert to blob and process
  canvas.toBlob((blob) => {
    if (blob) {
      const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
      processImageFile(file);
    }
    // Stop camera stream
    cameraStream.getTracks().forEach(track => track.stop());
    setCameraStream(null);
    setShowCameraPreview(false);
  }, 'image/jpeg', 0.9);
};

const cancelCameraCapture = () => {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    setCameraStream(null);
  }
  setShowCameraPreview(false);
};

const processImageFile = (file: File) => {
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
  // Validate form before saving
  if (!validateForm()) {
    return; // Validation failed, don't proceed with save
  }

  try {
    setIsSaving(true);
    const userId = sessionStorage.getItem("userID");
    const token = sessionStorage.getItem("authToken");

    if (!userId || !token) {
      throw new Error("User session expired. Please log in again.");
    }

    // Get the existing photo1 URL from session storage or form data

    // Create FormData for the request
    const formDataToSend = new FormData();
    
    // Append all form fields
formDataToSend.append('userID', userId);
formDataToSend.append('firstName', formData.firstName.trim());
formDataToSend.append('lastName', formData.lastName.trim());
formDataToSend.append('email', formData.email.trim());
formDataToSend.append('phoneNumber', formData.phone.trim());  // Changed from mobileNUM
formDataToSend.append('address', formData.address.trim());    // Changed from addressLine1
formDataToSend.append('securityQuestion', formData.securityQuestion.trim());  // Changed from secreatQuestion
formDataToSend.append('securityAnswer', formData.securityAnswer.trim());      // Changed from hintAnswer
    // Handle file upload
    let tempImageUrl: string | null = null;
    if (selectedFile) {
      // Create a temporary URL for the new image
      tempImageUrl = URL.createObjectURL(selectedFile);
      // Update session storage immediately for better UX
      sessionStorage.setItem('profileImage', tempImageUrl);
      // Dispatch event to update header
      window.dispatchEvent(new CustomEvent('profileImageUpdated', {
        detail: { imageUrl: tempImageUrl }
      }));
      // Add the file to form data
      formDataToSend.append('file', selectedFile);
    } 

    const result = await updateUserDetails({ token, formData: formDataToSend });
    
    // Check if we have a new image URL in the response
    const newImageUrl = result.profileImageUrl || result.data?.imageUrl || tempImageUrl || profileImage || formData.userImage;
    
    if (newImageUrl) {
      // Update session storage with the new image URL
      sessionStorage.setItem('profileImage', newImageUrl);
      setProfileImage(newImageUrl);
      setFormData(prev => ({
        ...prev,
        userImage: newImageUrl
      }));
      
      // Dispatch event to update header with the final image URL
      window.dispatchEvent(new CustomEvent('profileImageUpdated', {
        detail: { imageUrl: newImageUrl }
      }));
    } else if (profileImage) {
      // If no URL from response but we have a local preview
      sessionStorage.setItem("profileImage", profileImage);
      window.dispatchEvent(new CustomEvent('profileImageUpdated', {
        detail: { imageUrl: profileImage }
      }));
    }

    setShowSuccessMessage(true);
    
    // Auto-scroll to center of page when success message appears
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
    }, 100);

  } catch (error) {
    console.error("Error updating profile:", error);
    toast({
      variant: "destructive",
      title: "Error",
      description: error instanceof Error ? error.message : "Failed to update profile",
    });
  } finally {
    setIsSaving(false);
  }
};

const handleLogout = () => {
  sessionStorage.clear();
  localStorage.removeItem("userRole");
  navigate("/");
};

// 4. Fix the Avatar component in the JSX
<Avatar className="h-32 w-32 relative group">
  <AvatarImage
    src={profileImage || formData.userImage || "https://api.dicebear.com/7.x/avataaars/svg?seed=teacher"}
    alt={`${formData.firstName || ''} ${formData.lastName || ''}`.trim() || 'User'}
    onError={(e) => {
      console.error('Failed to load profile image:', profileImage || formData.userImage);
      e.currentTarget.src = "https://api.dicebear.com/7.x/avataaars/svg?seed=teacher";
    }}
    className="object-cover w-full h-full"
  />
  <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
    {formData.firstName?.[0]}{formData.lastName?.[0] || 'U'}
  </AvatarFallback>
</Avatar>
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
          <LoadingOverlay isLoading={isReloading} message="Reloading..." />
      {/* Header - Hide on profile settings page */}
   
      <Header 
        onLogout={handleLogout} 
        isHeaderCollapsed={isHeaderCollapsed}
        onToggleHeader={handleToggleHeader}
      />
     
      <div className="container max-w-4xl mx-auto p-2 space-y-2 flex-1 overflow-y-auto max-[1024px]:overflow-x-hidden max-[1024px]:touch-pan-y">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Profile Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your account information</p>
        </div>
        {/* Profile Picture Section */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Picture</CardTitle>
            <CardDescription>Update your profile picture</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-6">
            <div className="relative">

<Avatar className="w-24 h-24 relative">
  {isImageLoading && (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
    </div>
  )}
  <AvatarImage 
    src={getProfileImageUrl(profileImage || formData.userImage) || undefined}
    alt={`${formData.firstName || ''} ${formData.lastName || ''}`.trim() || 'User'}
    onLoad={() => setIsImageLoading(false)}
    onError={(e) => {
      console.error('Failed to load profile image');
      setIsImageLoading(false);
    }}
    className={`object-cover w-full h-full ${
      isImageLoading ? 'opacity-0' : 'opacity-100'
    }`}
  />
  {!isImageLoading && !getProfileImageUrl(profileImage || formData.userImage) && (
     <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
    {formData.firstName?.[0]}{formData.lastName?.[0] || 'U'}
  </AvatarFallback>
  )}
</Avatar>
  <input
  key={fileInputKey}
  type="file"
  ref={fileInputRef}
  onChange={handleImageUpload}
  accept="image/jpeg,image/png,image/gif"
  className="hidden"
/>
<input
  key={cameraInputKey}
  type="file"
  ref={cameraInputRef}
  onChange={(e) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
      setCameraInputKey(prev => prev + 1);
    }
  }}
  accept="image/jpeg,image/png,image/gif"
  capture="environment"
  className="hidden"
/>
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button
      type="button"
      variant="secondary"
      size="icon"
      className="absolute -bottom-2 -right-2 rounded-full h-10 w-10"
    >
      <Camera className="h-5 w-5" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuItem onClick={handleCameraCapture}>
      <Camera className="h-4 w-4 mr-2" />
      Take Photo
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
      <ImageIcon className="h-4 w-4 mr-2" />
      Choose from Gallery
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
</div>
            <div>
              <p className="text-sm text-muted-foreground">
                Click the camera icon to take a photo or choose from gallery
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                JPG, PNG or GIF. Max size 2MB.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name <span className="text-destructive">*</span></Label>
                <Input
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  maxLength={60}
                />
                {errors.firstName && (
                  <p className="text-sm text-destructive">{errors.firstName}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  maxLength={60}
                />
                {errors.lastName && (
                  <p className="text-sm text-destructive">{errors.lastName}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email Address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Phone Number
              </Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleInputChange}
              />
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Address
              </Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
              />
              {errors.address && (
                <p className="text-sm text-destructive">{errors.address}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Security Settings</CardTitle>
            <CardDescription>Manage your security settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="securityQuestion">
                  Select Security Question <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.securityQuestion}
                  onValueChange={handleSecurityQuestionChange}
                >
                  <SelectTrigger id="securityQuestion">
                    <SelectValue placeholder="Select a question" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Your favorite color?">
                      Your favorite color?
                    </SelectItem>
                    <SelectItem value="What was your first pet?">
                      What was your first pet?
                    </SelectItem>
                    <SelectItem value="What is your library card number?">
                      What is your library card number?
                    </SelectItem>
                    <SelectItem value="What is your mother's maiden name?">
                      What is your mother's maiden name?
                    </SelectItem>
                    <SelectItem value="What was the name of your first pet?">
                      What was the name of your first pet?
                    </SelectItem>
                    <SelectItem value="What city were you born in?">
                      What city were you born in?
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.securityQuestion && (
                  <p className="text-sm text-destructive">{errors.securityQuestion}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="securityAnswer">
                  Security Answer <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="securityAnswer"
                  name="securityAnswer"
                  value={formData.securityAnswer}
                  onChange={handleSecurityAnswerChange}
                  placeholder="Enter your answer"
disabled={!formData.securityQuestion || formData.securityQuestion.trim() === ''}                />
                {errors.securityAnswer && (
                  <p className="text-sm text-destructive">{errors.securityAnswer}</p>
                )}
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              Fields marked with '<span className="text-destructive">*</span>' are mandatory
            </p>
          </CardContent>
        </Card>

        <Separator />

       <div className="flex justify-end gap-4 pb-8 relative">
         {showSuccessMessage && (
  // <>
  //   <div className="fixed inset-0 backdrop-blur-sm z-[45] animate-in fade-in-0 duration-300" />
  //   <div className="fixed inset-0 flex items-center justify-center z-[50] animate-in fade-in-0 zoom-in-95 duration-300">
  //     <div className="bg-white text-gray-800 px-6 py-6 sm:px-8 sm:py-8 rounded-xl shadow-2xl max-w-md sm:max-w-lg lg:max-w-xl mx-4">
  //       <div className="flex flex-col items-center text-center">
  //         <div className="w-12 h-12 sm:w-10 sm:h-10 bg-green-500 rounded-full flex items-center justify-center mb-4">
  //           <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  //             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 9" />
  //           </svg>
  //         </div>
  //         <span className="text-lg sm:text-xl font-semibold text-gray-800 mb-6">Profile updated successfully</span>
  //         <Button 
  //           onClick={() => setShowSuccessMessage(false)}
  //           className="bg-green-500 hover:bg-green-600 text-white px-5 py-2"
  //         >
  //           OK
  //         </Button>
  //       </div>
  //     </div>
  //   </div>
  // </>

         <div className="fixed inset-0 flex items-center justify-center z-[50] p-4">
          {/* Backdrop blur */}
          <div className="absolute inset-0 bg-black bg-opacity-50" />
          
          <Card className="responsive-card w-full max-w-md relative z-10 transform -translate-x-0 -translate-y-0">
            <CardContent className="pt-6 xs-mobile:pt-4 sm-mobile:pt-5">
              <div className="text-center space-y-4 xs-mobile:space-y-3 sm-mobile:space-y-3.5">
                <div className="flex justify-center">
                  <div className="w-16 h-16 xs-mobile:w-12 xs-mobile:h-12 sm-mobile:w-14 sm-mobile:h-14 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 xs-mobile:w-6 xs-mobile:h-6 sm-mobile:w-7 sm-mobile:h-7 text-green-600" />
                  </div>
                </div>
                
                <div className="space-y-2 xs-mobile:space-y-1">
                  <h2 className="text-xl xs-mobile:text-lg sm-mobile:text-xl font-bold text-gray-900">Profile Updated</h2>
                  <p className="text-sm xs-mobile:text-xs text-gray-600">
                    Your changes have been saved successfully
                  </p>
                </div>
                
                <div className="pt-4 xs-mobile:pt-3 sm-mobile:pt-3.5">
                  <Button 
                   onClick={() => setShowSuccessMessage(false)}
                    className="responsive-button w-full xs-mobile:text-xs sm-mobile:text-sm xs-mobile:min-h-[2.5rem] sm-mobile:min-h-[2.75rem]"
                  >
                    Ok
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
)}
          <Button onClick={handleSave}>
            Save Changes
          </Button>
         </div> 
      </div>
      
      {/* Validation Error Dialog */}
      {showValidationErrorDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-2xl">
            <div className="text-center">
              <div className="mb-4">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                  <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </div>
              </div>
              <h3 className="text-lg style={{fontWeight: '600'}} text-gray-900 mb-2">{validationErrorMessage}</h3>
              {/* <p className="text-sm text-gray-500 mb-6">Please correct the errors and try again.</p> */}
              <div className="flex justify-center gap-4">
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
                >
                  OK
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Camera Preview Modal */}
      {showCameraPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" style={{ paddingTop: '80px' }}>
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 shadow-2xl max-h-[calc(100vh-120px)] overflow-y-auto">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Camera Preview</h3>
              
              {/* Video Preview */}
              <div className="mb-4 bg-black rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-auto max-h-96 object-cover"
                />
              </div>
              
              <p className="text-sm text-gray-600 mb-6">
                Position yourself in the camera and click "Capture Photo" when ready
              </p>
              
              <div className="flex justify-center gap-4">
                <Button
                  variant="outline"
                  onClick={cancelCameraCapture}
                  className="px-6"
                >
                  Cancel
                </Button>
                <Button
                  onClick={capturePhoto}
                  className="px-6"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Capture Photo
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

export default ProfileSettings;
