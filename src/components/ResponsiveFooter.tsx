import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface FooterSection {
  section_name: string;
  mobile_behavior: string;
  desktop_behavior: string;
  items: FooterItem[];
}

interface FooterItem {
  type: "text" | "link" | "contact_info" | "business_hours" | "email_input" | "social_icon";
  content?: string;
  label?: string;
  url?: string;
  icon?: string;
  value?: string;
  clickable?: boolean;
  action?: string;
  highlight?: boolean;
  badge?: string;
  badge_color?: string;
  placeholder?: string;
  button_text?: string;
  button_color?: string;
  validation?: boolean;
  success_message?: string;
  error_message?: string;
  platform?: string;
  color?: string;
  max_characters?: number;
}

interface BottomBarItem {
  type: "copyright" | "legal_links" | "payment_methods";
  text?: string;
  font_size_mobile?: string;
  font_size_desktop?: string;
  color?: string;
  layout?: string;
  separator?: string;
  links?: { label: string; url: string }[];
  label?: string;
  icons?: string[];
  icon_height_mobile?: string;
  icon_height_desktop?: string;
  grayscale?: boolean;
  spacing?: string;
}

export function ResponsiveFooter() {
  const [email, setEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const subscribeEmail = useMutation(api.emailSubscriptions.subscribeEmail);

  // Handle responsive behavior
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Toggle accordion sections on mobile
  const toggleSection = (sectionName: string) => {
    setExpandedSections((prev: Record<string, boolean>) => ({
      ...prev,
      [sectionName]: !prev[sectionName]
    }));
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSubscribing(true);
    try {
      await subscribeEmail({ email });
      toast.success("Thank you for subscribing to our newsletter!");
      setEmail("");
    } catch (error: any) {
      if (error.message?.includes("already subscribed")) {
        toast.info("This email is already subscribed to our newsletter.");
      } else {
        toast.error("Failed to subscribe. Please try again.");
      }
    } finally {
      setIsSubscribing(false);
    }
  };

  // Footer sections data
  const footerSections: FooterSection[] = [
    {
      section_name: "About Us",
      mobile_behavior: "Collapsible accordion with chevron icon",
      desktop_behavior: "Always expanded",
      items: [
        {
          type: "text",
          content: "Your one-stop destination for all your shopping needs. Quality products at affordable prices.",
          max_characters: 150
        },
        {
          type: "link",
          label: "Our Story",
          url: "/about"
        },
        {
          type: "link",
          label: "Careers",
          url: "/careers"
        },
        {
          type: "link",
          label: "Press & Media",
          url: "/press"
        }
      ]
    },
    {
      section_name: "Customer Service",
      mobile_behavior: "Collapsible accordion",
      desktop_behavior: "Always expanded",
      items: [
        {
          type: "link",
          label: "Help Center",
          url: "/support-tickets"
        },
        {
          type: "link",
          label: "Track Order",
          url: "/track-order"
        },
        {
          type: "link",
          label: "Shipping Info",
          url: "/shipping"
        },
        {
          type: "link",
          label: "Returns & Refunds",
          url: "/returns"
        },
        {
          type: "link",
          label: "Raise Support Ticket",
          url: "/support-tickets",
          highlight: true
        },
        {
          type: "link",
          label: "FAQ",
          url: "/faq"
        }
      ]
    },
    {
      section_name: "Shop",
      mobile_behavior: "Collapsible accordion",
      desktop_behavior: "Always expanded",
      items: [
        {
          type: "link",
          label: "All Products",
          url: "/products"
        },
        {
          type: "link",
          label: "New Arrivals",
          url: "/new-arrivals"
        },
        {
          type: "link",
          label: "Best Sellers",
          url: "/best-sellers"
        },
        {
          type: "link",
          label: "Sale",
          url: "/sale",
          badge: "Hot",
          badge_color: "#E74C3C"
        },
        {
          type: "link",
          label: "Gift Cards",
          url: "/gift-cards"
        }
      ]
    },
    {
      section_name: "Contact Us",
      mobile_behavior: "Collapsible accordion",
      desktop_behavior: "Always expanded",
      items: [
        {
          type: "contact_info",
          icon: "phone",
          label: "Phone",
          value: "+1 (555) 123-4567",
          clickable: true,
          action: "tel:+15551234567"
        },
        {
          type: "contact_info",
          icon: "email",
          label: "Email",
          value: "support@ecommerce.com",
          clickable: true,
          action: "mailto:support@ecommerce.com"
        },
        {
          type: "contact_info",
          icon: "location",
          label: "Address",
          value: "123 Commerce St, City, State 12345",
          clickable: false
        },
        {
          type: "business_hours",
          label: "Business Hours",
          value: "Mon-Fri: 9AM-6PM EST"
        }
      ]
    },
    {
      section_name: "Newsletter",
      mobile_behavior: "Always visible, compact form",
      desktop_behavior: "Full width form",
      items: [
        {
          type: "text",
          content: "Subscribe to get special offers and updates"
        },
        {
          type: "email_input",
          placeholder: "Enter your email",
          button_text: "Subscribe",
          button_color: "#4A90E2",
          validation: true,
          success_message: "Thank you for subscribing!",
          error_message: "Please enter a valid email"
        }
      ]
    },
    {
      section_name: "Follow Us",
      mobile_behavior: "Horizontal icon layout",
      desktop_behavior: "Horizontal icon layout",
      items: [
        {
          type: "social_icon",
          platform: "Facebook",
          icon: "facebook",
          url: "https://facebook.com/yourstore",
          color: "#1877F2"
        },
        {
          type: "social_icon",
          platform: "Instagram",
          icon: "instagram",
          url: "https://instagram.com/yourstore",
          color: "#E4405F"
        },
        {
          type: "social_icon",
          platform: "Twitter",
          icon: "twitter",
          url: "https://twitter.com/yourstore",
          color: "#1DA1F2"
        },
        {
          type: "social_icon",
          platform: "LinkedIn",
          icon: "linkedin",
          url: "https://linkedin.com/company/yourstore",
          color: "#0A66C2"
        },
        {
          type: "social_icon",
          platform: "YouTube",
          icon: "youtube",
          url: "https://youtube.com/@yourstore",
          color: "#FF0000"
        }
      ]
    }
  ];

  // Bottom bar items
  const bottomBarItems: BottomBarItem[] = [
    {
      type: "copyright",
      text: "© 2025 YourStore. All rights reserved.",
      font_size_mobile: "12px",
      font_size_desktop: "14px",
      color: "#95A5A6"
    },
    {
      type: "legal_links",
      layout: "horizontal",
      separator: "|",
      links: [
        {
          label: "Privacy Policy",
          url: "/privacy"
        },
        {
          label: "Terms of Service",
          url: "/terms"
        },
        {
          label: "Cookie Policy",
          url: "/cookies"
        },
        {
          label: "Accessibility",
          url: "/accessibility"
        }
      ],
      font_size_mobile: "12px",
      font_size_desktop: "14px",
      color: "#95A5A6"
    },
    {
      type: "payment_methods",
      label: "We Accept",
      icons: [
        "visa",
        "mastercard",
        "amex",
        "paypal",
        "apple_pay",
        "google_pay"
      ],
      icon_height_mobile: "20px",
      icon_height_desktop: "24px",
      grayscale: true,
      spacing: "12px"
    }
  ];

  return (
    <footer className="bg-gray-900 text-white">
      <div className="px-4 py-10 sm:px-6 md:px-8 lg:px-20">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {footerSections.map((section) => (
            <div 
              key={section.section_name} 
              className={`${section.section_name === "Newsletter" || section.section_name === "Follow Us" ? "lg:col-span-3" : ""}`}
            >
              {/* Section Header with Accordion Toggle for Mobile */}
              <div 
                className="flex justify-between items-center cursor-pointer md:cursor-default pb-2 md:pb-0 border-b md:border-none border-gray-800"
                onClick={() => toggleSection(section.section_name)}
              >
                <h3 className="text-base sm:text-lg font-bold tracking-wide">
                  {section.section_name}
                </h3>
                {section.mobile_behavior.includes("Collapsible") && (
                  <button 
                    className="md:hidden focus:outline-none text-gray-400 hover:text-white"
                    aria-label={`Toggle ${section.section_name} section`}
                  >
                    <svg 
                      className={`w-5 h-5 transform transition-transform ${
                        expandedSections[section.section_name] ? 'rotate-180' : ''
                      }`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M19 9l-7 7-7-7" 
                      />
                    </svg>
                  </button>
                )}
              </div>

              {/* Section Content */}
              <div 
                className={`mt-4 space-y-3 ${
                  section.mobile_behavior.includes("Collapsible") && !expandedSections[section.section_name] 
                    ? 'hidden md:block' 
                    : 'block'
                }`}
              >
                {section.items.map((item, index) => (
                  <div key={index} className="space-y-2">
                    {item.type === "text" && (
                      <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
                        {item.content}
                      </p>
                    )}

                    {item.type === "link" && (
                      <a 
                        href={item.url?.startsWith('/') ? item.url : '#'} 
                        onClick={(e) => {
                          if (item.url === '/support-tickets') {
                            e.preventDefault();
                            // Navigate to support page
                            window.location.hash = '/support';
                            const event = new CustomEvent('navigateToSupport');
                            window.dispatchEvent(event);
                          }
                        }}
                        className={`block text-sm sm:text-base hover:text-blue-400 transition-colors ${
                          item.highlight 
                            ? 'text-blue-400 font-medium' 
                            : 'text-gray-400'
                        }`}
                      >
                        {item.label}
                        {item.badge && (
                          <span 
                            className="ml-2 px-2 py-0.5 text-xs rounded-full font-bold"
                            style={{ backgroundColor: item.badge_color }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </a>
                    )}

                    {item.type === "contact_info" && (
                      <div className="flex items-start">
                        <div className="mr-2 mt-0.5">
                          {item.icon === "phone" && (
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                          )}
                          {item.icon === "email" && (
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                          )}
                          {item.icon === "location" && (
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          )}
                        </div>
                        {item.clickable ? (
                          <a 
                            href={item.action} 
                            className="text-sm sm:text-base text-gray-300 hover:text-white transition-colors"
                          >
                            {item.value}
                          </a>
                        ) : (
                          <span className="text-sm sm:text-base text-gray-300">
                            {item.value}
                          </span>
                        )}
                      </div>
                    )}

                    {item.type === "business_hours" && (
                      <div className="flex items-start">
                        <span className="text-sm sm:text-base text-gray-300">
                          <span className="font-medium">{item.label}:</span> {item.value}
                        </span>
                      </div>
                    )}

                    {item.type === "email_input" && (
                      <form onSubmit={handleSubscribe} className="space-y-3">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={item.placeholder}
                            className="flex-1 px-3 py-2 rounded-md bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                          />
                          <button
                            type="submit"
                            disabled={isSubscribing}
                            className="px-4 py-2 rounded-md text-white font-medium hover:bg-blue-700 transition-colors text-sm sm:text-base"
                            style={{ backgroundColor: item.button_color }}
                          >
                            {isSubscribing ? 'Subscribing...' : item.button_text}
                          </button>
                        </div>
                      </form>
                    )}

                    {item.type === "social_icon" && index === section.items.findIndex(i => i.type === "social_icon") && (
                      <div className="flex space-x-4">
                        {section.items
                          .filter(i => i.type === "social_icon")
                          .map((socialItem, socialIndex) => (
                            <a
                              key={socialIndex}
                              href={socialItem.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-300 hover:text-white transition-colors"
                              style={{ color: socialItem.color }}
                            >
                              <span className="sr-only">{socialItem.platform}</span>
                              {socialItem.icon === "facebook" && (
                                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                                </svg>
                              )}
                              {socialItem.icon === "instagram" && (
                                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.63c-2.43 0-2.784-.012-3.808-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
                                </svg>
                              )}
                              {socialItem.icon === "twitter" && (
                                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                                </svg>
                              )}
                              {socialItem.icon === "linkedin" && (
                                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.761 0 5-2.239 5-5v-14c0-2.761-2.239-5-5-5zm-11 19h-3v-10h3v10zm-1.5-11.268c-.966 0-1.75-.784-1.75-1.75s.784-1.75 1.75-1.75 1.75.784 1.75 1.75-.784 1.75-1.75 1.75zm13.5 11.268h-3v-5.604c0-1.337-.026-3.063-1.867-3.063-1.867 0-2.153 1.459-2.153 2.967v5.7h-3v-10h2.881v1.367h.041c.401-.761 1.379-1.563 2.837-1.563 3.033 0 3.593 1.996 3.593 4.59v5.606z" clipRule="evenodd" />
                                </svg>
                              )}
                              {socialItem.icon === "youtube" && (
                                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path fillRule="evenodd" d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z" clipRule="evenodd" />
                                </svg>
                              )}
                            </a>
                          ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {bottomBarItems.map((item, index) => (
              <div key={index} className="text-center md:text-left w-full md:w-auto">
                {item.type === "copyright" && (
                  <p 
                    className="text-gray-500"
                    style={{ 
                      fontSize: isMobile ? item.font_size_mobile : item.font_size_desktop,
                      color: item.color
                    }}
                  >
                    {item.text}
                  </p>
                )}

                {item.type === "legal_links" && (
                  <div className="flex flex-wrap justify-center md:justify-start gap-4 md:gap-6">
                    {item.links?.map((link, linkIndex) => (
                      <div key={linkIndex} className="flex items-center">
                        <a 
                          href={link.url} 
                          className="text-gray-500 hover:text-white transition-colors"
                          style={{ 
                            fontSize: isMobile ? item.font_size_mobile : item.font_size_desktop,
                            color: item.color
                          }}
                        >
                          {link.label}
                        </a>
                        {linkIndex < (item.links?.length || 0) - 1 && (
                          <span 
                            className="mx-1 hidden"
                            style={{ color: item.color }}
                          >
                            {item.separator}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {item.type === "payment_methods" && (
                  <div className="flex flex-col items-center md:items-start">
                    <span 
                      className="text-gray-500 mb-2 text-xs font-semibold uppercase tracking-wider"
                      style={{ 
                        fontSize: isMobile ? item.font_size_mobile : item.font_size_desktop,
                        color: item.color
                      }}
                    >
                      {item.label}
                    </span>
                    <div className="flex flex-wrap justify-center md:justify-start gap-2">
                      {item.icons?.map((icon, iconIndex) => (
                        <div 
                          key={iconIndex} 
                          className="bg-gray-800 rounded p-1"
                          style={{ 
                            height: isMobile ? item.icon_height_mobile : item.icon_height_desktop,
                            filter: item.grayscale ? 'grayscale(100%)' : 'none'
                          }}
                        >
                          <div className="bg-gray-400 rounded w-8 h-full flex items-center justify-center opacity-70 hover:opacity-100 transition-opacity">
                            <span className="text-[10px] text-gray-800 font-bold">{icon.charAt(0).toUpperCase()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}