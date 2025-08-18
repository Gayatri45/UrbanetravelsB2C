import React from "react";

const Container = ({ children }) => (
  <div className="relative ">{children}</div>
);

const TwoColumn = ({ children }) => (
  <div className="flex flex-col md:flex-row justify-between max-w-screen-xl mx-auto py-20 md:py-24 items-center p-6">
    {children}
  </div>
);

const Column = ({ children }) => (
  <div className="w-full max-w-md mx-auto md:max-w-none md:mx-0">{children}</div>
);

const ImageColumn = ({ children }) => (
  <Column className="md:w-6/12 flex-shrink-0 relative">{children}</Column>
);

const TextColumn = ({ textOnLeft, children }) => (
  <Column
    className={`md:w-6/12 mt-16 md:mt-0 ${
      textOnLeft
        ? "md:mr-12 lg:mr-16 md:order-first"
        : "md:ml-12 lg:ml-16 md:order-last"
    }`}
  >
    {children}
  </Column>
);

const Image = ({ src, alt, rounded, border, shadow }) => (
  <img
    src={src}
    alt={alt}
    className={`${rounded ? "rounded-lg" : ""} mt-10  w-full object-cover`}
  />
);

const TextContent = ({ children }) => (
  <div className="lg:py-8 text-center md:text-left">{children}</div>
);

const Subheading = ({ children }) => (
  <h2 className="text-center md:text-left text-orange-500 font-bold text-xl tracking-wider">
    {children}
  </h2>
);

const Heading = ({ children }) => (
  <h1 className="mt-4 font-black text-center text-3xl sm:text-4xl lg:text-5xl md:text-left leading-tight text-gray-800">
    {children}
  </h1>
);

const Steps = ({ children }) => <ul className="mt-12 space-y-8">{children}</ul>;

const Step = ({ children }) => (
  <li className="flex flex-col md:flex-row items-center md:items-start group">
    {children}
  </li>
);

const StepNumber = ({ children }) => (
  <div className="font-semibold text-4xl leading-none text-orange-400 group-hover:text-orange-600 transition-colors duration-300">
    {children}
  </div>
);

const StepText = ({ children }) => (
  <div className="mt-3 md:mt-0 md:ml-6">{children}</div>
);

const StepHeading = ({ children }) => (
  <h6 className="leading-none text-xl font-semibold text-gray-800 group-hover:text-orange-600 transition-colors duration-300">
    {children}
  </h6>
);

const StepDescription = ({ children }) => (
  <p className="mt-3 max-w-xs leading-loose text-sm text-gray-600 font-medium">
    {children}
  </p>
);

export default function StepsComponent({
  subheading = "Simple Steps",
  heading = (
    <>
      <span className="text-gray-700">Easy to</span> <span className="text-orange-500">Get Started</span>
    </>
  ),
  imageSrc = "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  imageRounded = true,
  imageBorder = true,
  imageShadow = true,
  textOnLeft = true,
  steps = null,
}) {
  const defaultSteps = [
    {
      heading: "Register",
      description: "Create an account with us using Google or Facebook.",
    },
    {
      heading: "Verification",
      description:
        "Browse and Download the template that you like from the marketplace.",
    },
    {
      heading: "Access",
      description:
        "Follow the instructions to setup and customize the template to your needs.",
    },
  ];

  if (!steps) steps = defaultSteps;

  return (
    <Container>
      <TwoColumn>
        <TextColumn textOnLeft={textOnLeft}>
          <TextContent>
            <Subheading>{subheading}</Subheading>
            <Heading>{heading}</Heading>
            <Steps>
              {steps.map((step, index) => (
                <Step key={index}>
                  <StepNumber>{(index + 1).toString().padStart(2, "0")}</StepNumber>
                  <StepText>
                    <StepHeading>{step.heading}</StepHeading>
                    <StepDescription>{step.description}</StepDescription>
                  </StepText>
                </Step>
              ))}
            </Steps>
          </TextContent>
        </TextColumn>
        <ImageColumn>
          <Image
            src={imageSrc}
            alt="Team working together"
            rounded={imageRounded}
            border={imageBorder}
            shadow={imageShadow}
          />
          {imageBorder && (
            <div className="absolute -bottom-6 -right-6 w-full h-full rounded-lg"></div>
          )}
        </ImageColumn>
      </TwoColumn>
    </Container>
  );
}