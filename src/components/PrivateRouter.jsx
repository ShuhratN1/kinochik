
// import { Navigate } from "react-router-dom";
// import { useAuth } from "../AuthContext.jsx"; 

// export default function PrivateRouter({ children }) {
//   const { user, loadingUser } = useAuth();

//   if (loadingUser) {
//     return (
//       <div className="min-h-screen flex items-center justify-center text-white">
//         Loading...
//       </div>
//     );
//   }

//   if (!user) {
//     return <Navigate to="/" replace />;
//   }
//   return children;
// }



  
import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx"; 

export default function PrivateRouter({ children }) {
  const { user, loadingUser } = useAuth();

  if (loadingUser) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  
  return children;
} 