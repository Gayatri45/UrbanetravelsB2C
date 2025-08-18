const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-4">   
      {/* Copyright */}
      <div className="text-center text-gray-500 border-gray-700 ">
        &copy; {new Date().getFullYear()} UrbaneTravels. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
