import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import oxfordIgniteLogo from "@/assets/oxford-ignite-logo.png";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import LoadingOverlay from "@/components/LoadingOverlay";
import { useQueryClient } from '@tanstack/react-query';
import { fetchUserDetails, getUserDetailsQueryKey } from '@/hooks/useUserDetailsQuery';
import LoadingIndicator from "@/components/LoadingIndicator";
import { fetchJwtToken, login as loginService } from "@/services/authService";
import { fetchChapters as fetchChaptersService } from "@/services/contentService";

const Login = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isReloading, setIsReloading] = useState(false);
  const loginInFlightRef = useRef(false);

  // Handle browser back button
  useEffect(() => {
    const handleBackButton = (event: PopStateEvent) => {
      // Prevent default back navigation
      event.preventDefault();
      
      // Show loading state
      setIsReloading(true);
      
      // Force a page reload after a short delay
      const timer = setTimeout(() => {
        window.location.reload();
      }, 500);
      
      return () => clearTimeout(timer);
    };

    // Add a new entry to the history stack
    window.history.pushState(null, '', window.location.href);
    
    // Add event listener
    window.addEventListener('popstate', handleBackButton);
    
    // Clean up
    return () => {
      window.removeEventListener('popstate', handleBackButton);
    };
  }, []);

  const validateUsername = (name: string) => {
    const trimmed = name.trim();
    
    // If empty, reject
    if (!trimmed) {
      return false;
    }
    
    // Accept any format that might be stored in database
    // This allows: emails, usernames with dots, underscores, numbers, etc.
    // Only reject obviously invalid formats (like just spaces)
    if (trimmed.length > 0 && !/^\s+$/.test(trimmed)) {
      return true;
    }
    
    return false;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loginInFlightRef.current) {
      return;
    }

    if (!validateUsername(username)) {
      toast.error("Invalid username. Please enter a valid username.");
      return;
    }

    loginInFlightRef.current = true;

    setIsLoading(true);

    try {
      // 🔑 Step 1: Get JWT from /api/token
      const jwtToken = await fetchJwtToken({ username, password });
      if (!jwtToken) {
        toast.error("Failed to generate token");
        setIsLoading(false);
        return;
      }
      
      // Store JWT in sessionStorage immediately
      sessionStorage.setItem("authToken", jwtToken);
      console.log("JWT token stored in sessionStorage:", jwtToken);
      

      // 🔑 Step 2: Call /login with JWT in header
      let data: any;
      try {
        data = await loginService({ username, password });
      } catch (e: any) {
        toast.error(e?.message || "Invalid credentials");
        setIsLoading(false);
        return;
      }
      console.log("Login API Response:", data);

      const loginData = data?.data ?? data;

      // 🔑 Step 3: Store JWT + user info in sessionStorage
      if (jwtToken) {
        sessionStorage.setItem("authToken", jwtToken);
        console.log("JWT token stored:", jwtToken);
      }

      if (loginData?.userTypeName) {
        sessionStorage.setItem("userTypeName", loginData.userTypeName);
      }
      if (loginData?.firstName) {
        sessionStorage.setItem("firstName", loginData.firstName);
        console.log("firstName stored:", loginData.firstName);
      }
      if (loginData?.lastName) {
        sessionStorage.setItem("lastName", loginData.lastName);
        console.log("lastName stored:", loginData.lastName);
      }
      if (loginData?.userID) {
        sessionStorage.setItem("userID", loginData.userID.toString());
      }

      if (loginData?.roleId) {
        sessionStorage.setItem("roleId", loginData.roleId.toString());
      }
      if (loginData?.roleName) {
        sessionStorage.setItem("roleName", String(loginData.roleName));
      }

      // Don't store email from main login API - will get correct email from details API
      // if (data.email) {
      //   sessionStorage.setItem("email", data.email);
      //   console.log("email stored:", data.email);
      // }

      // Fetch additional login details
      if (loginData?.userID) {
        try {
          const detailsData = await queryClient.fetchQuery({
            queryKey: getUserDetailsQueryKey(loginData.userID.toString()),
            queryFn: () => fetchUserDetails({ userId: loginData.userID.toString(), token: jwtToken })
          });
            console.log("Login details API Response:", detailsData);
            
            // Store additional details in session storage (only security details from details API)
            // Email from main login API might be wrong, prioritize details API email
            console.log("Login API email (potentially wrong):", data.email);
            console.log("Details API email field:", detailsData.email);
            console.log("All details API fields:", Object.keys(detailsData));
            
            // Check for various possible email field names in details API
            const possibleEmailFields = ['email', 'emailAddress', 'userEmail', 'loginEmail', 'mail', 'contactEmail'];
            let foundEmail = null;
            let emailField = null;
            
            for (const field of possibleEmailFields) {
              if (detailsData[field]) {
                foundEmail = detailsData[field];
                emailField = field;
                break;
              }
            }
            
            // Always use details API email if found, regardless of main login API email
            if (foundEmail) {
              sessionStorage.setItem("email", foundEmail);
              console.log(`Using email from details API field '${emailField}' (correct):`, foundEmail);
              console.log(`Ignoring main login API email (wrong):`, loginData?.email);
            } else {
              // Only use main login API email if no email found in details API
              sessionStorage.setItem("email", loginData?.email);
              console.log("No email found in details API, using main login API email:", loginData?.email);
            }
            if (detailsData.firstName) {
              sessionStorage.setItem("firstName", detailsData.firstName);
              console.log("firstName from details API stored:", detailsData.firstName);
            }
            if (detailsData.lastName) {
              sessionStorage.setItem("lastName", detailsData.lastName);
              console.log("lastName from details API stored:", detailsData.lastName);
            }

            if (detailsData.roleId) {
              sessionStorage.setItem("roleId", detailsData.roleId.toString());
            }
            if (detailsData.roleName) {
              sessionStorage.setItem("roleName", String(detailsData.roleName));
            }
            // Map API fields to session storage used by ProfileSettings
            // security question in API: secreatQuestion -> stored as secretQuestion
            if (detailsData.secreatQuestion) {
              sessionStorage.setItem("secretQuestion", detailsData.secreatQuestion);
              console.log("secretQuestion from details API stored:", detailsData.secreatQuestion);
            }
            // security answer field name may still be hintAnswer (keep as-is if present)
            if (detailsData.hintAnswer) {
              sessionStorage.setItem("hintAnswer", detailsData.hintAnswer);
              console.log("hintAnswer from details API stored:", detailsData.hintAnswer);
            }
            // phone number from details API -> stored as phone
            // backend may expose it as mobileNUM or phoneNumber, so check both
             if (detailsData.address || detailsData.addressLine1) {
              const addr = detailsData.address || detailsData.addressLine1;
              sessionStorage.setItem("address", addr);
              console.log("address from details API stored:", addr);
            }

            // phone number from details API -> stored as mobileNUM
            // backend may expose it as MobileNUM, mobileNUM, or phoneNumber, so check all
            if (detailsData.MobileNUM || detailsData.mobileNUM || detailsData.phoneNumber) {
              const phone = detailsData.MobileNUM || detailsData.mobileNUM || detailsData.phoneNumber;
              sessionStorage.setItem("mobileNUM", phone);
              console.log("Phone from details API stored:", phone);
            }
            // Store any other fields from details API
            sessionStorage.setItem("loginDetails", JSON.stringify(detailsData));
        } catch (error) {
          console.error("Error fetching login details:", error);
        }
      }

      // Store the complete login response for Prelogin page
      const enhancedData = {
        ...loginData,
        username: username,  // Add the username that was sent
        password: password   // Add the password that was sent
      };
      sessionStorage.setItem("loginResponse", JSON.stringify(enhancedData));
      console.log("Enhanced loginResponse stored:", enhancedData);

      // Check only isAgreeTermsAndCondition and allowPasswordChange conditions
      const { isAgreeTermsAndCondition, allowPasswordChange } = loginData || {};
      console.log("Navigation check:", { isAgreeTermsAndCondition, allowPasswordChange });

      if (isAgreeTermsAndCondition === 1 && allowPasswordChange === 1) {
        // Both are 1 - navigate to chapters
        console.log("Both conditions are 1, navigating to chapters");
        navigate("/chapters");
        return; 
      }
      else if (isAgreeTermsAndCondition === 1 && allowPasswordChange === 0) {
        // isAgreeTermsAndCondition is 1 and allowPasswordChange is 0 - navigate to chapters
        console.log("isAgreeTermsAndCondition is 1 and allowPasswordChange is 0, navigating to chapters");
        navigate("/chapters");
        return;
      }
      else if (isAgreeTermsAndCondition === 0 && allowPasswordChange === 0) {
        // Both are 0 - navigate to prelogin (security only + checkbox)
        console.log("Both conditions are 0, navigating to prelogin");
        navigate("/prelogin");
        return;
      } else if (isAgreeTermsAndCondition === 0 && allowPasswordChange === 1) {
        // isAgreeTermsAndCondition is 0 and allowPasswordChange is 1 - navigate to prelogin (both sections)
        console.log("isAgreeTermsAndCondition is 0 and allowPasswordChange is 1, navigating to prelogin");
        navigate("/prelogin");
        return;
      }
      
      // Fallback: navigate to chapters
      console.log("Fallback, navigating to chapters");
      navigate("/chapters");

      // Example: fetch chapters using stored token
      const defaultSummary = data.summary && data.summary.length > 0 ? data.summary[0] : null;
      if (defaultSummary && jwtToken) {
        sessionStorage.setItem("selectedClass", defaultSummary.planClassId.toString());
        sessionStorage.setItem("selectedSubject", defaultSummary.subjectID.toString());

        try {
          const chaptersData = await fetchChaptersService({
            userId: data.userID?.toString?.() || String(data.userID || ''),
            planClassId: defaultSummary.planClassId
          });
          sessionStorage.setItem("chapters", JSON.stringify(chaptersData));
        } catch {
          toast.error("Failed to fetch chapters after login.");
        }
      }

      // Navigate based on user type
      if (data.userTypeName === "parent") {
        navigate("/parent-dashboard");
      } else {
        navigate("/chapters");
      }

      toast.success("Login successful");
    } catch (error) {
      toast.error("Server error. Please try again later.");
    } finally {
      setIsLoading(false);
      loginInFlightRef.current = false;
    }
  };

  // Loading overlay style
  const loadingOverlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    pointerEvents: 'auto',
    backdropFilter: 'blur(4px)',
  };

  // Prevent scrolling on desktop only, allow scrolling on mobile (< 850px)
  useEffect(() => {
    const handleResize = () => {
      // Only lock body scroll when the page fully fits in the viewport.
      // This avoids cutting off the footer on tablets (e.g. 10" portrait) where width is large
      // but height may still require scrolling.
      const doc = document.documentElement;
      const needsScroll = doc.scrollHeight > window.innerHeight + 1;

      if (window.innerWidth >= 901 && !needsScroll) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'auto';
      }
    };

    // Set initial state
    handleResize();

    // Add resize listener
    window.addEventListener('resize', handleResize);
    
    // Clean up
    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className="min-h-screen w-full flex flex-col bg-gradient-to-br from-primary/5 via-background to-secondary/5 overflow-y-auto">
      {isLoading && (
        <div style={loadingOverlayStyle}>
          <div className="text-center p-6 bg-white rounded-lg shadow-xl max-w-sm mx-4">
            <LoadingIndicator />
            <h3 className="text-lg font-semibold mb-1">Signing In...</h3>
          </div>
        </div>
      )}
      <Header 
        pageType="login"
        isHeaderCollapsed={false}
        onToggleHeader={() => {}}
      />
    
      <div className="flex-1 flex items-center justify-center px-3 py-4 xs-mobile:px-2 xs-mobile:py-3 sm-mobile:px-3 sm-mobile:py-4">
        <Card className="responsive-card w-full max-w-sm md:max-w-md p-5 xs-mobile:p-4 sm-mobile:p-5 tablet:p-8 space-y-4 xs-mobile:space-y-3 shadow-xl">
          <div className="text-center space-y-3 xs-mobile:space-y-2">
            <div className="flex justify-center">
              <img
                src={oxfordIgniteLogo}
                alt="Oxford Ignite"
                className="h-16 w-auto xs-mobile:h-10 sm-mobile:h-14 tablet:h-18 lg-tablet:h-20"
              />
            </div>
          </div>

          <form onSubmit={handleLogin} className={`responsive-form space-y-4 xs-mobile:space-y-3 ${isLoading ? 'opacity-70' : ''}`}>
            <div className="space-y-2 xs-mobile:space-y-2">
              <Label htmlFor="username" className="text-sm xs-mobile:text-xs" style={{fontWeight: '600'}}>Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="xs-mobile:min-h-[2.25rem] sm-mobile:min-h-[2.5rem] xs-mobile:text-xs font-normal placeholder:font-normal"
                required
              />
            </div>

            <div className="space-y-2 xs-mobile:space-y-2">
              <Label htmlFor="password" className="text-sm xs-mobile:text-xs" style={{fontWeight: '600'}}>Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="xs-mobile:min-h-[2.25rem] sm-mobile:min-h-[2.5rem] pr-12 xs-mobile:pr-8 xs-mobile:text-xs font-normal placeholder:font-normal"
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground xs-mobile:right-2 xs-mobile:p-1"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 xs-mobile:h-3.5 xs-mobile:w-3.5" />
                  ) : (
                    <Eye className="h-4 w-4 xs-mobile:h-3.5 xs-mobile:w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* <Button 
              type="submit" 
              className="responsive-button w-full xs-mobile:min-h-[2.25rem] sm-mobile:min-h-[2.5rem] mt-4 xs-mobile:mt-3 xs-mobile:text-xs" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-3 w-3 xs-mobile:h-2.5 xs-mobile:w-2.5 animate-spin" />
                  <span className="xs-mobile:text-xs">Signing in...</span>
                </>
              ) : (
                <span className="xs-mobile:text-xs">Sign In</span>
              )}
            </Button> */}


             <div className="space-y-2 xs-mobile:space-y-2">
               <Button 
                type="submit"
                value={isLoading ? "Signing in..." : "Sign In"}
                className="w-full xs-mobile:min-h-[2.25rem] sm-mobile:min-h-[2.5rem] mt-4 xs-mobile:mt-3 px-4 xs-mobile:text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                style={{fontWeight: '600'}}
                disabled={isLoading}
              > {isLoading ? (
                <>
                  <LoadingIndicator size="large" inline />
                  <span className="xs-mobile:text-xs" style={{fontWeight: '600'}}>Signing in...</span>
                </>
              ) : (
                <span className="xs-mobile:text-xs" style={{fontWeight: '600'}}>Sign In</span>
              )}
                </Button>
            </div>
            
            <div className="flex justify-between items-center xs-mobile:flex-col xs-mobile:gap-2 sm-mobile:flex-row sm-mobile:gap-3 pt-3 xs-mobile:pt-2">
              <a 
                href="#"
                className="inline-flex items-center justify-start whitespace-nowrap text-sm focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 px-2 py-1 xs-mobile:text-xs xs-mobile:h-7 xs-mobile:px-3 xs-mobile:justify-center hover:bg-blue-500 hover:text-white hover:border hover:border-blue-500 rounded transition-colors duration-200"
                style={{fontWeight: '600'}}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/reset-password');
                }}
              >
                Reset Password
              </a>
              <a 
                href="https://oxford-uat.excelindia.com/Oxford-ignite/School/Home.aspx"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-end whitespace-nowrap text-sm focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 px-2 py-1 xs-mobile:text-xs xs-mobile:h-7 xs-mobile:px-3 xs-mobile:justify-center hover:bg-blue-500 hover:text-white hover:border hover:border-blue-500 rounded transition-colors duration-200"
                style={{fontWeight: '600'}}
              >
                Admin login
              </a>
            </div>
          </form>
        </Card>
      </div>
      <Footer className="mt-auto" />
    </div>
  );
};

export default Login;
