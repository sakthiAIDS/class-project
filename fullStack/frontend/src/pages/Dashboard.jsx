import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import API from "../components/api";
function Dashboard(){
    const location = useLocation();
    const[userdata,setUserdata] = useState("");
    useEffect(()=>{
        setUserdata(location.state);
    },[]);
    const checkendpoint = async() => {
        try {
            const response = await API.get("/users/getuserbyid");
            setUserdata(response.data.data);
            console.log(response.data);
        } catch (error) {
            console.error(error.response?.data?.message || error.message);
        }
    }
    return(
        <div>
        <h1>Dashboard</h1>
        <p>Name: {userdata?.name}</p>
        <p>Email: {userdata?.email}</p>
        <p>Age: {userdata?.age}</p>
        <button onClick={checkendpoint}>Check API</button>
        <Link
            to="/tasks"
            className="ml-3 inline-block rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
        >
            Go to Tasks
        </Link>
        </div>
    );
}
export default Dashboard