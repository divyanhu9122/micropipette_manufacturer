"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import { submitEnquiry } from "@/features/enquiries/submit-enquiry";
import {
  useSiteSettings,
  useSiteNavigation,
} from "@/features/site/SiteSettings";
import { showResult } from "@/components/motion/motion";
import InnerPageHero from "@/components/layout/InnerPageHero";
import styles from "./Contact.module.css";
import CatalogueModal from "@/components/ui/CatalogueModal";
import {
  catalogueHref,
  useCatalogueDialog,
} from "@/components/ui/use-catalogue-dialog";

interface FormState {
  contactPerson: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  enquiryType: string;
  preferredBrand: string;
  productCategory: string;
  message: string;
}

interface FormErrors {
  contactPerson?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  country?: string;
  enquiryType?: string;
  message?: string;
}

export default function ContactPageApp() {
  const contact = useSiteSettings().contact || {};
  const navigation = useSiteNavigation();
  const [receipt, setReceipt] = useState("");
  const [formData, setFormData] = useState<FormState>({
    contactPerson: "",
    companyName: "",
    email: "",
    phone: "",
    country: "",
    enquiryType: "",
    preferredBrand: "",
    productCategory: "",
    message: "",
  });

  const [fileName, setFileName] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const catalogue = useCatalogueDialog([]);

  function chooseTopic(
    event: React.MouseEvent<HTMLAnchorElement>,
    topic: string,
  ) {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    setFormData((previous) => ({ ...previous, enquiryType: topic }));
    setErrors((previous) => ({ ...previous, enquiryType: undefined }));
  }

  const validate = (): boolean => {
    const errs: FormErrors = {};

    if (!formData.contactPerson.trim()) {
      errs.contactPerson = "Please enter your full name.";
    }
    if (!formData.companyName.trim()) {
      errs.companyName = "Please enter your company name.";
    }
    if (!formData.email.trim()) {
      errs.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!formData.phone.trim()) {
      errs.phone = "Please enter your phone or WhatsApp number.";
    }
    if (!formData.country.trim()) {
      errs.country = "Please enter your country.";
    }
    if (!formData.enquiryType) {
      errs.enquiryType = "Please select an enquiry type.";
    }
    if (!formData.message.trim()) {
      errs.message = "Please describe your requirement or message.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName("");
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const selectedReference = new FormData(
      event.currentTarget as HTMLFormElement,
    ).get("referenceFile");
    const referenceFile =
      selectedReference instanceof File && selectedReference.size
        ? selectedReference
        : undefined;
    if (isSubmitting) return;
    if (!validate()) {
      // Once the messages are on the page, go to the first field that needs one.
      const form = event.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setIsSubmitting(true);
    setSubmissionError("");
    try {
      const reference = await submitEnquiry(
        {
          name: formData.contactPerson,
          company: formData.companyName,
          email: formData.email,
          phone: formData.phone,
          country: formData.country,
          type: "Universal / General",
          enquiryType: "contact",
          message: `[Enquiry: ${formData.enquiryType}] [Brand: ${formData.preferredBrand || "Any"}] [Category: ${formData.productCategory || "Any"}] ${formData.message}`,
        },
        referenceFile,
      );
      setReceipt(reference);
      setIsSubmitted(true);
    } catch (cause) {
      setSubmissionError(
        cause instanceof Error
          ? cause.message
          : "Your enquiry could not be saved. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      contactPerson: "",
      companyName: "",
      email: "",
      phone: "",
      country: "",
      enquiryType: "",
      preferredBrand: "",
      productCategory: "",
      message: "",
    });
    setFileName("");
    setErrors({});
    setIsSubmitted(false);
  };

  return (
    <div className={styles.contactPage}>
      {/* Hero */}
      <InnerPageHero
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
        title="Contact Us"
        description="Get in touch for product information, quotations, OEM/private-label requirements, bulk enquiries, distributor opportunities or technical assistance."
      />

      {/* Main Contact Section */}
      <section className={styles.contactSection}>
        <div className={`wrap ${styles.contactLayout}`}>
          {/* Aside Information */}
          <aside className={styles.contactInfoPanel}>
            <span className={styles.contactTag}>GET IN TOUCH</span>
            <h2>How Can We Help?</h2>
            <p>
              Choose the most suitable enquiry route and our team can respond
              according to your requirement.
            </p>

            <div className={styles.contactInfoList}>
              <a
                href="#contact-form"
                aria-label="Product Enquiry"
                className={`card-surface ${styles.contactInfoItem}`}
                onClick={(event) => chooseTopic(event, "Product Enquiry")}
              >
                <span>01</span>
                <div>
                  <strong>Product Enquiry</strong>
                  <p>
                    Questions about micropipettes, bottle-top dispensers,
                    balances or other scientific products.
                  </p>
                </div>
              </a>
              <a
                href="#contact-form"
                aria-label="OEM / Private Label"
                className={`card-surface ${styles.contactInfoItem}`}
                onClick={(event) => chooseTopic(event, "OEM / Private Label")}
              >
                <span>02</span>
                <div>
                  <strong>OEM & Private Label</strong>
                  <p>
                    Custom branding, private-label, packaging and bulk
                    manufacturing discussions.
                  </p>
                </div>
              </a>
              <a
                href="#contact-form"
                aria-label="Distributor / Dealer Enquiry"
                className={`card-surface ${styles.contactInfoItem}`}
                onClick={(event) =>
                  chooseTopic(event, "Distributor / Dealer Enquiry")
                }
              >
                <span>03</span>
                <div>
                  <strong>Distributor / Business Enquiry</strong>
                  <p>
                    For dealership, distribution, bulk supply or long-term B2B
                    requirements.
                  </p>
                </div>
              </a>
              <a
                href="#contact-form"
                aria-label="Technical Assistance"
                className={`card-surface ${styles.contactInfoItem}`}
                onClick={(event) => chooseTopic(event, "Technical Assistance")}
              >
                <span>04</span>
                <div>
                  <strong>Technical Assistance</strong>
                  <p>
                    Product documentation, service, calibration or technical
                    product questions.
                  </p>
                </div>
              </a>
            </div>

            <div className={styles.contactDirect}>
              {contact.email && (
                <div className="linked-card">
                  <span>Email</span>
                  <a className="card-link" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                </div>
              )}
              {contact.phone && (
                <div className="linked-card">
                  <span>Phone / WhatsApp</span>
                  <a
                    className="card-link"
                    href={`tel:${contact.phone.replace(/[^+0-9]/g, "")}`}
                  >
                    {contact.phone}
                  </a>
                </div>
              )}
              {contact.businessHours && (
                <div>
                  <span>Business hours</span>
                  <strong>{contact.businessHours}</strong>
                </div>
              )}
              {contact.address && (
                <div>
                  <span>Address</span>
                  <p>{contact.address}</p>
                </div>
              )}
              {!contact.email && !contact.phone && (
                <p>
                  Send your enquiry using this form. Our team will review it and
                  contact you using the details you provide.
                </p>
              )}
            </div>
          </aside>

          {/* Form Panel */}
          <section
            id="contact-form"
            tabIndex={-1}
            className={styles.contactFormPanel}
          >
            <div className={styles.contactFormHead}>
              <span className={styles.contactTag}>SEND AN ENQUIRY</span>
              <h2>Tell Us What You Need</h2>
              <p>
                Fill in the form below and select the type of enquiry that best
                matches your requirement.
              </p>
            </div>

            {isSubmitted ? (
              <div ref={showResult} className={styles.successBox} role="status">
                <div
                  className={`${styles.successIcon} success-tick`}
                  aria-hidden="true"
                >
                  ✓
                </div>
                <h3>Enquiry Submitted Successfully</h3>
                <p>
                  Your reference: <strong>{receipt}</strong>. Keep it when
                  following up.
                </p>
                <p>
                  Thank you for contacting us. Your details have been received,
                  and our technical and commercial team will review your request
                  and respond shortly.
                </p>
                <button
                  type="button"
                  className="btn primary"
                  onClick={handleReset}
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form
                className={styles.contactForm}
                onSubmit={handleSubmit}
                noValidate
              >
                {submissionError && (
                  <p
                    ref={showResult}
                    role="alert"
                    style={{ color: "#b42318", padding: "12px 0" }}
                  >
                    {submissionError}
                  </p>
                )}
                <div className={styles.contactFormGrid}>
                  <label htmlFor="contactPerson">
                    <span>Contact Person *</span>
                    <input
                      id="contactPerson"
                      name="contactPerson"
                      type="text"
                      placeholder="Enter full name"
                      value={formData.contactPerson}
                      onChange={handleChange}
                      aria-invalid={!!errors.contactPerson}
                      aria-describedby={
                        errors.contactPerson ? "contactPerson-error" : undefined
                      }
                      className={errors.contactPerson ? styles.inputError : ""}
                      required
                    />
                    {errors.contactPerson && (
                      <span
                        id="contactPerson-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.contactPerson}
                      </span>
                    )}
                  </label>

                  <label htmlFor="companyName">
                    <span>Company Name *</span>
                    <input
                      id="companyName"
                      name="companyName"
                      type="text"
                      placeholder="Enter company name"
                      value={formData.companyName}
                      onChange={handleChange}
                      aria-invalid={!!errors.companyName}
                      aria-describedby={
                        errors.companyName ? "companyName-error" : undefined
                      }
                      className={errors.companyName ? styles.inputError : ""}
                      required
                    />
                    {errors.companyName && (
                      <span
                        id="companyName-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.companyName}
                      </span>
                    )}
                  </label>

                  <label htmlFor="contactEmail">
                    <span>Email *</span>
                    <input
                      id="contactEmail"
                      name="email"
                      type="email"
                      placeholder="name@company.com"
                      value={formData.email}
                      onChange={handleChange}
                      aria-invalid={!!errors.email}
                      aria-describedby={
                        errors.email ? "contactEmail-error" : undefined
                      }
                      className={errors.email ? styles.inputError : ""}
                      required
                    />
                    {errors.email && (
                      <span
                        id="contactEmail-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.email}
                      </span>
                    )}
                  </label>

                  <label htmlFor="contactPhone">
                    <span>Phone / WhatsApp *</span>
                    <input
                      id="contactPhone"
                      name="phone"
                      type="tel"
                      placeholder="+91 ..."
                      value={formData.phone}
                      onChange={handleChange}
                      aria-invalid={!!errors.phone}
                      aria-describedby={
                        errors.phone ? "contactPhone-error" : undefined
                      }
                      className={errors.phone ? styles.inputError : ""}
                      required
                    />
                    {errors.phone && (
                      <span
                        id="contactPhone-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.phone}
                      </span>
                    )}
                  </label>

                  <label htmlFor="contactCountry">
                    <span>Country *</span>
                    <input
                      id="contactCountry"
                      name="country"
                      type="text"
                      placeholder="Enter country"
                      value={formData.country}
                      onChange={handleChange}
                      aria-invalid={!!errors.country}
                      aria-describedby={
                        errors.country ? "contactCountry-error" : undefined
                      }
                      className={errors.country ? styles.inputError : ""}
                      required
                    />
                    {errors.country && (
                      <span
                        id="contactCountry-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.country}
                      </span>
                    )}
                  </label>

                  <label htmlFor="enquiryType">
                    <span>Enquiry Type *</span>
                    <select
                      id="enquiryType"
                      name="enquiryType"
                      value={formData.enquiryType}
                      onChange={handleChange}
                      aria-invalid={!!errors.enquiryType}
                      aria-describedby={
                        errors.enquiryType ? "enquiryType-error" : undefined
                      }
                      className={errors.enquiryType ? styles.inputError : ""}
                      required
                    >
                      <option value="">Select enquiry type</option>
                      <option value="Product Enquiry">Product Enquiry</option>
                      <option value="Request Quote">Request Quote</option>
                      <option value="OEM / Private Label">
                        OEM / Private Label
                      </option>
                      <option value="Distributor / Dealer Enquiry">
                        Distributor / Dealer Enquiry
                      </option>
                      <option value="Bulk Requirement">Bulk Requirement</option>
                      <option value="Technical Assistance">
                        Technical Assistance
                      </option>
                      <option value="Catalogue / Resource Request">
                        Catalogue / Resource Request
                      </option>
                      <option value="General Enquiry">General Enquiry</option>
                    </select>
                    {errors.enquiryType && (
                      <span
                        id="enquiryType-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.enquiryType}
                      </span>
                    )}
                  </label>

                  <label htmlFor="preferredBrand">
                    <span>Preferred Brand</span>
                    <select
                      id="preferredBrand"
                      name="preferredBrand"
                      value={formData.preferredBrand}
                      onChange={handleChange}
                    >
                      <option value="">Select brand</option>
                      {navigation.brands.map((brand) => (
                        <option key={brand.slug} value={brand.name}>
                          {brand.name}
                        </option>
                      ))}
                      <option value="Not Sure / Any Suitable Brand">
                        Not Sure / Any Suitable Brand
                      </option>
                    </select>
                  </label>

                  <label htmlFor="productCategory">
                    <span>Product / Category</span>
                    <input
                      id="productCategory"
                      name="productCategory"
                      type="text"
                      placeholder="Product name or category"
                      value={formData.productCategory}
                      onChange={handleChange}
                    />
                  </label>

                  <label
                    htmlFor="requirementMessage"
                    className={styles.contactSpan2}
                  >
                    <span>Requirement / Message *</span>
                    <textarea
                      id="requirementMessage"
                      name="message"
                      rows={7}
                      placeholder="Tell us about your product, quantity, application, OEM or technical requirement..."
                      value={formData.message}
                      onChange={handleChange}
                      aria-invalid={!!errors.message}
                      aria-describedby={
                        errors.message ? "message-error" : undefined
                      }
                      className={errors.message ? styles.inputError : ""}
                      required
                    />
                    {errors.message && (
                      <span
                        id="message-error"
                        className={styles.fieldError}
                        role="alert"
                      >
                        {errors.message}
                      </span>
                    )}
                  </label>

                  <label
                    htmlFor="referenceFile"
                    className={`${styles.contactSpan2} ${styles.contactUploadField}`}
                  >
                    <span>Upload Reference File</span>
                    <input
                      id="referenceFile"
                      type="file"
                      name="referenceFile"
                      accept="application/pdf,image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                    />
                    <small className={styles.contactUploadNote}>
                      {fileName
                        ? `Selected: ${fileName}`
                        : "Optional PDF, PNG, JPG or WebP reference file, up to 3 MB."}
                    </small>
                  </label>
                </div>

                <div className={styles.contactSubmit}>
                  <p>
                    Your details will be used only to respond to your enquiry
                    and related business communication.
                  </p>
                  <button
                    className="btn primary"
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                  >
                    {isSubmitting
                      ? "Submitting Enquiry..."
                      : "Submit Enquiry →"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </section>

      {/* Bottom Cross-link Section */}
      <section
        className={`${styles.contactSection} ${styles.contactBottomSection}`}
      >
        <div className={`wrap ${styles.contactBottomGrid}`}>
          <Link
            href="/products"
            aria-label="Explore products"
            className={`card-surface ${styles.contactBottomItem}`}
          >
            <span className={styles.contactTag}>PRODUCTS</span>
            <h3>Looking for a Product?</h3>
            <p>
              Browse the complete product portfolio before sending your
              requirement.
            </p>
            <span className="btn secondary">Explore Products →</span>
          </Link>

          <Link
            href="/oem"
            aria-label="OEM & Private Label"
            className={`card-surface ${styles.contactBottomItem}`}
          >
            <span className={styles.contactTag}>OEM</span>
            <h3>Need Your Own Brand?</h3>
            <p>
              Use the dedicated OEM/private-label enquiry workflow for custom
              branding requirements.
            </p>
            <span className="btn secondary">OEM & Private Label →</span>
          </Link>

          <a
            href={catalogueHref()}
            aria-haspopup="dialog"
            aria-label="Open download center"
            className={`card-surface ${styles.contactBottomItem}`}
          >
            <span className={styles.contactTag}>RESOURCES</span>
            <h3>Need Technical Documents?</h3>
            <p>
              Access catalogues, datasheets, manuals and other available
              resources.
            </p>
            <span className="btn secondary">Open Download Center →</span>
          </a>
        </div>
      </section>

      <CatalogueModal isOpen={catalogue.isOpen} onClose={catalogue.close} />
    </div>
  );
}
