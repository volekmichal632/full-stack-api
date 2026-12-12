
// Login.js:
import { Outlet, Link, useNavigate } from "react-router";
import './Navigation.css'

import { useAuth } from '../auth/AuthContext.tsx';



function Navigation() {
    const navigate = useNavigate();
    const { accessToken, setAccessToken } = useAuth();
    async function Logout() {
  try {
    await fetch("http://localhost:5000/api/logout", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  } finally {
    setAccessToken(null);
    navigate("/login");
  }
}
  return (
    <div>
      <nav>
        <ul>
          <li>
            <Link to="/">Home</Link>
          </li>
          <li>
            <Link to="/addArticle">Add article</Link>
          </li>
          <li>
            <Link to="/articles">Articles</Link>
            
          </li>
          
          <li>
            <div className="logout" onClick={Logout}>Logout</div>
          </li>
        </ul>
      </nav>
      <hr />
      <Outlet />
    </div>
  );
}

export default Navigation;