import {lazy, useEffect, useRef, useState} from "react";
import Swal from "sweetalert2";
import PageService from "../../../service/mainServices/PageService.js";
import getTemplateName from "../../../utils/getTemplateName.js";
import {useCurrentShopThemeId, useCurrentVendorId} from "../../../utils/shopUtils.js";
import {useThemeConfig} from "../../../context/themeHooks.js";
import MessageService from "../../../service/messaging/Messaging.js";

const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
    },
});

const components = {
    default: lazy(() => import("./template/ContactUs.default.jsx")),
    black: lazy(() => import("./template/ContactUs.black.jsx")),
    modern: lazy(() => import("./template/ContactUs.modern.jsx")),
};

const defaultContent = {
    pageTitle: "Update Your Contact Information, This is default content",
    pageSubTitle: "Have a question or want to work together? We're here to help!",
    mainTitle: "Send Us a Message",
    subTitle: "Feel free to contact us",
    firstNameLabel: "First Name",
    lastNameLabel: "Last Name",
    emailLabel: "E-mail",
    contactLabel: "Contact Details",
    messageLabel: "Message",
    buttonText: "Send a Message",
    firstNamePlaceholder: "Enter Your First Name",
    lastNamePlaceholder: "Enter Your Last Name",
    emailPlaceholder: "Enter Your E-mail",
    contactPlaceholder: "Enter Your Contact Number",
    messagePlaceholder: "Enter Your Message",
    contactCardTitle: "Hi ! we are always here to help you",
    image: null,
};

const defaultContacts = [
    {id: "1", type: "phone", value: "071 234567"},
    {id: "2", type: "email", value: "abc@gmail.com"},
    {id: "3", type: "address", value: "Colombo 04"},
];

const useContactUsController = () => {
    const {themeConfig} = useThemeConfig();
    const vendorId = useCurrentVendorId();
    const sending = useRef(false);
    const [isSending, setIsSending] = useState(false);
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [pageContent, setPageContent] = useState({...defaultContent, contacts: defaultContacts});
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        contact: "",
        message: "",
    });

    const handleInputChange = (event) => {
        const {name, value} = event.target;
        setFormData((prev) => ({...prev, [name]: value}));
    };

    const handleSendMessage = async (event) => {
        event?.preventDefault?.();
        if (sending.current) return;
        const email = formData.email.trim().toLowerCase();
        const message = formData.message.trim();
        const name = [formData.firstName.trim(), formData.lastName.trim()].filter(Boolean).join(" ");
        const phone = formData.contact.trim();
        if (!email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            Toast.fire({icon: "error", title: "Enter a valid email address and a message."});
            return;
        }
        if (email.length > 254 || name.length > 201 || phone.length > 20 || message.length > 5000) {
            Toast.fire({icon: "error", title: "Please use a name under 202 characters, a phone number under 21 characters, and a message under 5001 characters."});
            return;
        }
        const recipientId = Number(vendorId);
        if (!Number.isInteger(recipientId) || recipientId <= 0) {
            Toast.fire({icon: "error", title: "Shop details are still loading. Please try again shortly."});
            return;
        }
        sending.current = true;
        setIsSending(true);
        try {
            await MessageService.submitContactMessage({vendorId: recipientId, email, message, ...(name && {name}), ...(phone && {phone})});
            setFormData({firstName: "", lastName: "", email: "", contact: "", message: ""});
            Toast.fire({icon: "success", title: "Your message has been sent to the shop."});
        } catch (error) {
            Toast.fire({
                icon: "error",
                title: error.status === 429
                    ? "Too many messages. Please wait a minute before trying again."
                    : "We couldn't send your message. Your details have been kept so you can try again.",
            });
        } finally {
            sending.current = false;
            setIsSending(false);
        }
    };

    const fetchPageContent = async () => {
        try {
            const response = await PageService.getPageContent({slug: "contact"});
            const pageComponents = response.components || [];
            if (pageComponents.length !== 0) {
                const main = pageComponents.find((component) => component.type === "Main")?.props || {};
                const contacts = pageComponents.find((component) => component.type === "Contacts")?.props?.contacts || [];
                setPageContent({...defaultContent, ...main, contacts: contacts.length ? contacts : defaultContacts});
            } else {
                setPageContent({...defaultContent, contacts: defaultContacts});
            }
        } catch (error) {
            console.log(error.message);
            setPageContent({...defaultContent, contacts: defaultContacts});
        } finally {
            setIsPageLoading(false);
        }
    };

    useEffect(() => {
        fetchPageContent();
    }, []);

    return {
        isPageLoading,
        pageContent,
        formData,
        themeConfig,
        isSending,
        onInputChange: handleInputChange,
        onSendMessage: handleSendMessage,
    };
};

export const ContactUs = (props) => {
    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;
    const controllerProps = useContactUsController();

    return SelectedComponent ? <SelectedComponent {...props} {...controllerProps}/> : null;
};

export default ContactUs;
