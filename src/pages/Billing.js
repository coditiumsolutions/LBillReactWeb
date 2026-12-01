import React, { useState, useRef, useEffect } from "react";
import { Container,  TextField, MenuItem,  Button,  Box, FormControl, InputLabel, Typography, Select,  Alert, CircularProgress, Divider} from "@mui/material";
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import HomeRepairServiceIcon from '@mui/icons-material/HomeRepairService';
import ReCAPTCHA from "react-google-recaptcha";
import { generateElectricityPDF } from "../reports/ElectricityBill";
import { generateMaintenancePDF } from "../reports/MaintenanceBill"; 
import { generateNetMeteringPDF } from "../reports/NetMeteringBill"; 

const GOOGLE_TEST_SITE_KEY = "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";
const PRODUCTION_SITE_KEY =
  process.env.REACT_APP_RECAPTCHA_SITE_KEY || "6LeKXjsuAAAAAFz61emhLwzGUkQk8cMr3Uv_eQ6t";

const isLocalHost = () => {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
};

const Billing = () => {
  const usingLocalTestCaptcha = isLocalHost();
  const RECAPTCHA_SITE_KEY = usingLocalTestCaptcha
    ? GOOGLE_TEST_SITE_KEY
    : PRODUCTION_SITE_KEY;

  const [billingData, setBillingData] = useState({
    billingType: "electricity",
    btNo: "",
    project: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);

  const btNoRef = useRef(null);
  const captchaRef = useRef(null);

  useEffect(() => {
    if (btNoRef.current) {
      btNoRef.current.focus();
    }
  }, []);

  const formPanelSx = {
    // Form sits on the full-screen glass — keep this panel light/transparent
    backgroundColor: "transparent",
    border: "none",
    boxShadow: "none",
    p: { xs: 2, md: 2.5 },
    minWidth: 0,
    width: "100%",
  };

  // Professional color palette with perfect contrast
  const colors = {
    primary: "#1f53dc",
    primaryLight: "#3d6ce3",
    primaryDark: "#1a46bb",
    secondary: "#64748b",
    accent: "#f59e0b",
    text: "#ffffff",
    textLight: "#e2e8f0",
    textLighter: "#cbd5e1",
    success: "#10b981",
    error: "#dc2626",
    warning: "#f59e0b"
  };

  // ✅ Dropdown options
  const projects =
    billingData.billingType === "maintenance"
      ? [
        { value: "MohlanwalResidential", label: "MOHLANWAL - Residential" },
        { value: "MohlanwalCommercial", label: "MOHLANWAL - Commercial" },
        { value: "Orchards", label: "Orchard / EMC / NASHEMAN / ROSE GARDEN" },
      ]
      : [
        { value: "Mohlanwal", label: "Mohlanwal" },
        { value: "Orchards", label: "Orchard / EMC / NASHEMAN / ROSE GARDEN" },
      ];



  const handleInputChange = (e) => {
    setBillingData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const handleProjectChange = (e) => {
    setBillingData((prev) => ({ ...prev, project: e.target.value }));
    if (error) setError("");
  };

  const handleBillingTypeChange = (type) => {
    setBillingData((prev) => ({ ...prev, billingType: type }));
    if (error) setError("");
  };


  // // Hard coded Data, without api
  // const handleGenerate = async () => {
  //   setLoading(true);
  //   setError("");

  //   try {
  //     // ---------------------------------------------------
  //     // ⚙️ Hardcoded PDF generation logic
  //     // ---------------------------------------------------
  //     let pdfFunction = null;

  //     // 1️⃣ Maintenance Bill
  //     if (billingData.billingType === "maintenance") {
  //       pdfFunction = generateMaintenancePDF;
  //       console.log("🧾 Maintenance Bill Selected");
  //     }

  //     // 2️⃣ Electricity / Net Metering
  //     else if (billingData.billingType === "electricity") {
  //       if (billingData.project === "Orchards") {
  //         pdfFunction = generateNetMeteringPDF;
  //         console.log("⚡ Orchards Project → Net Metering Bill Selected");
  //       } else {
  //         pdfFunction = generateElectricityPDF;
  //         console.log("💡 Electricity Bill Selected (Normal)");
  //       }
  //     }

  //     // ---------------------------------------------------
  //     // 3️⃣ Validate selection
  //     // ---------------------------------------------------
  //     if (!pdfFunction) {
  //       setError("Unable to determine which bill to generate.");
  //       setLoading(false);
  //       return;
  //     }

  //     // ✅ Instead use dummy or existing billingData
  //     console.log("📄 Generating PDF directly...");
  //     pdfFunction(billingData, projects);
  //   } catch (err) {
  //     console.error("❌ Error:", err);
  //     setError("Error generating bill. Please try again.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const resetCaptcha = () => {
    setCaptchaToken(null);
    if (captchaRef.current) {
      captchaRef.current.reset();
    }
  };

  const handleCaptchaChange = (token) => {
    setCaptchaToken(token);
    if (error) setError("");
  };

  const handleGenerate = async () => {
    if (!billingData.billingType) return setError("Please select billing type");
    if (!billingData.btNo) return setError("Please enter BTNo");
    if (!billingData.project) return setError("Please select project");
    if (!captchaToken) return setError("Please complete the CAPTCHA");

    setLoading(true);
    setError("");

    try {
      let formattedBTNo = billingData.btNo.trim().toUpperCase();

      // Maintenance prefix + project validation
      if (billingData.billingType === "maintenance") {
        const selectedProject = projects.find(p => p.value === billingData.project);
        const projectLabel = selectedProject?.label || "";

        if (formattedBTNo.startsWith("BTL-") && !projectLabel.includes("MOHLANWAL - Residential")) {
          setError("Wrong Project Selected");
          return;
        }

        if (formattedBTNo.startsWith("BTLC-") && !projectLabel.includes("MOHLANWAL - Commercial")) {
          setError("Wrong Project Selected");
          return;
        }

        if (formattedBTNo.startsWith("BTOM-") && !projectLabel.includes("Orchard")) {
          setError("Wrong Project Selected");
          return;
        }
      }

      // Normalize project before API call
      let projectForApi = billingData.project;
      if (projectForApi === "MohlanwalResidential" || projectForApi === "MohlanwalCommercial") {
        projectForApi = "Mohlanwal";
      }

      // Auto prefix logic based on billing type + projectForApi
      if (
        !formattedBTNo.startsWith("BTL-") &&
        !formattedBTNo.startsWith("BTO-") &&
        !formattedBTNo.startsWith("BTLC-") &&
        !formattedBTNo.startsWith("BTOM-")
      ) {
        if (billingData.billingType === "electricity") {
          if (projectForApi === "Mohlanwal") {
            formattedBTNo = `BTL-${formattedBTNo}`;
          } else if (projectForApi === "Orchards") {
            formattedBTNo = `BTO-${formattedBTNo}`;
          }
        } else if (billingData.billingType === "maintenance") {
          if (billingData.project === "MohlanwalResidential") {
            formattedBTNo = `BTL-${formattedBTNo}`;
          } else if (billingData.project === "MohlanwalCommercial") {
            formattedBTNo = `BTLC-${formattedBTNo}`;
          } else if (projectForApi === "Orchards") {
            formattedBTNo = `BTOM-${formattedBTNo}`;
          }
        }
      }

      // Change base URL here manually
      // const baseUrl = "https://localhost:7108/api";
      // const baseUrl = "http://172.20.228.2/api";
      // const baseUrl = "https://btbilling-f9g3ahd4gpexhxha.canadacentral-01.azurewebsites.net/api";
      // const baseUrl = "http://34.31.174.65:5050/api";
      // const baseUrl = "http://103.175.122.32:82/api";
      const baseUrl = "https://softwaredemo.tech:82/api";

      const captchaHeaders = {
        "X-Recaptcha-Token": captchaToken,
      };

      let pdfFunction = null;
      let billPayload = null;

      if (billingData.billingType === "maintenance") {
        const apiUrl = `${baseUrl}/MaintenanceBill?btNo=${encodeURIComponent(formattedBTNo)}&project=${encodeURIComponent(projectForApi)}`;
        const response = await fetch(apiUrl, { headers: captchaHeaders });

        if (response.status === 401) {
          setError("CAPTCHA verification failed. Please try again.");
          resetCaptcha();
          return;
        }

        if (response.status === 404) {
          setError("No bill found for this BTNo and Project.");
          return;
        }

        if (!response.ok) throw new Error("Failed to fetch bill data");

        billPayload = await response.json();
        pdfFunction = generateMaintenancePDF;
      } else if (billingData.billingType === "electricity") {
        const apiUrl = `${baseUrl}/Electricity_NetMeterBill?BTNo=${encodeURIComponent(formattedBTNo)}&Project=${encodeURIComponent(projectForApi)}`;
        const response = await fetch(apiUrl, { headers: captchaHeaders });

        if (response.status === 401) {
          setError("CAPTCHA verification failed. Please try again.");
          resetCaptcha();
          return;
        }

        if (!response.ok) throw new Error("Failed to fetch bill data");

        const result = await response.json();

        if (!result?.found || !result?.data) {
          setError("No bill found for this BTNo and Project.");
          return;
        }

        billPayload = result.data;

        if (result.billType === "NetMeter") {
          pdfFunction = generateNetMeteringPDF;
        } else {
          pdfFunction = generateElectricityPDF;
        }
      }

      if (!pdfFunction || !billPayload || Object.keys(billPayload).length === 0) {
        setError("Unable to generate bill. Please try again.");
        return;
      }

      pdfFunction(billPayload, projects);
      resetCaptcha();
    } catch (err) {
      setError("Error fetching bill data. Please try again.");
      resetCaptcha();
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Prevent default form submit/refresh
      handleGenerate();
    }
  };


  // Enhanced field styles with modern look
  const fieldStyles = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
    '&:hover fieldset': {
      borderColor: colors.primaryLight,
    },
    '&.Mui-focused fieldset': {
      borderColor: colors.primary,
      borderWidth: '2px',
    },
  },
  "& .MuiInputBase-root": { 
    height: "48px",
    borderRadius: '8px',
    fontSize: '16px',
    display: 'flex',
    alignItems: 'center',
  },
  "& .MuiOutlinedInput-input": { 
    padding: "0 14px",
    color: '#1e293b',
    fontSize: '16px',
  },
  "& .MuiSelect-select": {
    fontSize: '16px',
  },
  "& .MuiInputLabel-root": {
    transform: "translate(14px, 12px) scale(1)",
    fontSize: '16px',
    color: '#64748b',
    "&.Mui-focused, &.MuiFormLabel-filled": {
      transform: "translate(12px, -8px) scale(0.85)",
      color: colors.primary,
      backgroundColor: '#ffffff',
      padding: '0 4px',
      fontWeight: '600'
    },
  },
  width: "100%",
  maxWidth: "100%",
};


  const BUTTON_BG = '#1f53dc';
  const BUTTON_BG_HOVER = '#1a46bb';
  const BUTTON_TEXT = '#ffffff';

  // Shared button color: #1f53dc (forced over MUI theme)
  const primaryButtonStyle = {
    bgcolor: `${BUTTON_BG} !important`,
    backgroundColor: `${BUTTON_BG} !important`,
    backgroundImage: 'none !important',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(31, 83, 220, 0.4)',
    fontWeight: 'bold',
    textTransform: 'none',
    padding: '10px 18px',
    height: '48px',
    fontSize: '16px',
    letterSpacing: '0.3px',
    minWidth: 0,
    color: `${BUTTON_TEXT} !important`,
    opacity: 1,
    '&:hover': {
      bgcolor: `${BUTTON_BG_HOVER} !important`,
      backgroundColor: `${BUTTON_BG_HOVER} !important`,
      backgroundImage: 'none !important',
      boxShadow: '0 6px 16px rgba(31, 83, 220, 0.5)',
      transform: 'translateY(-1px)',
    },
    '&:active': {
      transform: 'translateY(0)',
    },
    '&.Mui-disabled, &:disabled': {
      bgcolor: `${BUTTON_BG} !important`,
      backgroundColor: `${BUTTON_BG} !important`,
      backgroundImage: 'none !important',
      color: `${BUTTON_TEXT} !important`,
      boxShadow: 'none !important',
      opacity: '0.65 !important',
    },
    transition: 'all 0.3s ease'
  };

  
  // Billing type buttons — same #1f53dc for all states
  const billingTypeButtonStyle = (isActive) => ({
    borderRadius: '8px',
    textTransform: 'none',
    fontWeight: 'bold',
    padding: '10px 14px',
    flex: 1,
    minWidth: 0,
    height: '48px',
    fontSize: '16px',
    bgcolor: `${BUTTON_BG} !important`,
    backgroundColor: `${BUTTON_BG} !important`,
    backgroundImage: 'none !important',
    color: `${BUTTON_TEXT} !important`,
    border: isActive ? `2px solid ${BUTTON_BG_HOVER}` : `2px solid ${BUTTON_BG}`,
    boxShadow: isActive
      ? '0 4px 12px rgba(31, 83, 220, 0.5)'
      : '0 2px 8px rgba(31, 83, 220, 0.3)',
    opacity: 1,
    '&:hover': {
      bgcolor: `${BUTTON_BG_HOVER} !important`,
      backgroundColor: `${BUTTON_BG_HOVER} !important`,
      backgroundImage: 'none !important',
      boxShadow: '0 6px 16px rgba(31, 83, 220, 0.5)',
      transform: 'translateY(-1px)',
    },
    transition: 'all 0.3s ease'
  });

  // Icons for billing types
  const getBillingTypeIcon = (type, isActive) => {
    const iconStyle = {
      fontSize: '20px',
      marginRight: '6px',
      color: BUTTON_TEXT
    };

    switch (type) {
      case 'electricity':
        return <ElectricBoltIcon sx={iconStyle} />;
      case 'maintenance':
        return <HomeRepairServiceIcon sx={iconStyle} />;
      default:
        return null;
    }
  };

  return (
    <Box sx={{ 
      backgroundImage: 'url("/bahria-town-background.jpg")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      py: { xs: 3, md: 3 },
      px: { xs: 2, sm: 3 },
    }}>
      {/* Full-screen glassmorphism layer */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background: 'linear-gradient(160deg, rgba(255,255,255,0.18) 0%, rgba(0,43,91,0.28) 55%, rgba(0,43,91,0.38) 100%)',
          backdropFilter: 'blur(5px) saturate(120%)',
          WebkitBackdropFilter: 'blur(5px) saturate(120%)',
          border: '1px solid rgba(255,255,255,0.18)',
        }}
      />
      
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2, overflow: 'visible' }}>
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: '10px',
              boxShadow: '0 3px 10px rgba(220, 38, 38, 0.3)',
              textAlign: 'center',
              fontSize: '14px',
              fontWeight: '500',
              backgroundColor: 'rgba(220, 38, 38, 0.85)',
              color: 'white',
              py: 1,
              '& .MuiAlert-icon': {
                fontSize: '22px',
                color: 'white'
              }
            }}
          >
            {error}
          </Alert>
        )}

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          {/* Form content on full-screen glass */}
          <Box
            sx={{
              ...formPanelSx,
              display: 'flex',
              flexDirection: 'column',
              gap: 0,
              maxWidth: 600,
            }}
          >
            <Typography
              component="h2"
              sx={{
                fontWeight: 700,
                color: colors.text,
                fontSize: { xs: '1.15rem', sm: '1.3rem' },
                textAlign: 'center',
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.35)',
                m: 0,
                pb: 1.5,
              }}
            >
              Generate Duplicate Bill
            </Typography>

            <Divider sx={{ borderColor: '#D4AF37', borderBottomWidth: 2, mb: 1.5 }} />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 1,
                width: '100%',
                pb: 1.5,
              }}
            >
              {['electricity', 'maintenance'].map((type) => (
                <Button
                  key={type}
                  variant="contained"
                  disableElevation
                  onClick={() => handleBillingTypeChange(type)}
                  sx={{
                    ...billingTypeButtonStyle(billingData.billingType === type),
                    flex: 'unset',
                    minWidth: 0,
                    width: '100%',
                  }}
                  startIcon={getBillingTypeIcon(type, billingData.billingType === type)}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Button>
              ))}
            </Box>

            <Divider sx={{ borderColor: '#D4AF37', borderBottomWidth: 2, mb: 1.5 }} />

            <Box
              onKeyDown={handleKeyDown}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 1.25,
                width: '100%',
                pb: 1.5,
              }}
            >
              <TextField
                sx={fieldStyles}
                label="BT Number"
                name="btNo"
                value={billingData.btNo}
                onChange={handleInputChange}
                placeholder="Enter your BT Number (e.g 12345)"
                fullWidth
                inputRef={btNoRef}
              />

              <FormControl fullWidth sx={fieldStyles}>
                <InputLabel>Select Project</InputLabel>
                <Select
                  name="project"
                  value={billingData.project}
                  onChange={handleProjectChange}
                  label="Select Project"
                >
                  {projects.map((project) => (
                    <MenuItem key={project.value} value={project.value}>
                      {project.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Divider sx={{ borderColor: '#D4AF37', borderBottomWidth: 2, mb: 1.5 }} />

            {/* CAPTCHA — full-width field */}
            <Box
              sx={{
                position: 'relative',
                zIndex: 10,
                isolation: 'isolate',
                transform: 'translateZ(0)',
                width: '100%',
                backgroundColor: '#ffffff',
                borderRadius: '8px',
                px: 1.5,
                py: 1.25,
                minHeight: 78,
                boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
                overflow: 'visible',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                mb: 1.5,
                '& > div': {
                  width: '100% !important',
                  display: 'flex !important',
                  justifyContent: 'center',
                },
              }}
            >
              <ReCAPTCHA
                ref={captchaRef}
                sitekey={RECAPTCHA_SITE_KEY}
                theme="light"
                size="normal"
                onChange={handleCaptchaChange}
                onExpired={resetCaptcha}
                onErrored={resetCaptcha}
              />
            </Box>

            <Divider sx={{ borderColor: '#D4AF37', borderBottomWidth: 2, mb: 1.5 }} />

            {/* Generate Bill below CAPTCHA */}
            <Button
              variant="contained"
              onClick={handleGenerate}
              disabled={loading || !captchaToken}
              disableElevation
              sx={{
                ...primaryButtonStyle,
                minWidth: 160,
                height: 48,
                width: '100%',
                '&.MuiButton-root.Mui-disabled': {
                  bgcolor: '#1f53dc !important',
                  backgroundColor: '#1f53dc !important',
                  backgroundImage: 'none !important',
                  color: '#ffffff !important',
                  opacity: 0.65,
                  WebkitTextFillColor: '#ffffff',
                },
              }}
            >
              {loading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                  <CircularProgress size={18} color="inherit" />
                  Generating...
                </Box>
              ) : (
                'Generate Bill'
              )}
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Billing;