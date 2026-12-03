import API from "../components/api";
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { jwtDecode } from "jwt-decode";

function Login() {

    const navigate = useNavigate();

    const [logindata, setFormdata] = useState({
        email: "",
        password: ""
    })

    function handleChange(e) {
        setFormdata({
            ...logindata,
            [e.target.name]: e.target.value
        })
    }

    const handlesubmit = async (event) => {
        event.preventDefault();

        try {
            const response = await API.post("/api/users/login", logindata);

            if (response.data.success === true) {
                localStorage.setItem("token",response.data.token)
                const decode=jwtDecode(response.data.token)
                console.log(decode)

                if(decode.role=="admin"){
                alert("Login Success");
                navigate("/adminlayout/admindashboard",{state:response.data.user})
                }else{
                alert("login success")
                navigate("/dashboard", {
                    state: response.data.user
                });
            }
            }
        }
        catch (error) {
            alert(error.response?.data?.message || "Login Failed");
            console.log(error);
        }
    }

    return (
        <div className="min-h-screen bg-green-100 flex justify-center items-center">
            <form onSubmit={handlesubmit} className="bg-white w-96 p-8 rounded-lg shadow-lg">

                <h1 className="text-2xl font-bold text-center mb-6">Login Page</h1>

                <label className="block font-medium mb-2">Email</label>
                <input className="w-full border p-2 rounded mb-4 outline-none focus:border-blue-500" type="email" placeholder="Enter email" name="email" onChange={handleChange} />

                <label className="block font-medium mb-2">Password</label>
                <input className="w-full border p-2 rounded mb-5 outline-none focus:border-blue-500" type="password" placeholder="Enter password" name="password" onChange={handleChange} />

                <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">Login</button>

            </form>
        </div>
    )
}

export default Login;