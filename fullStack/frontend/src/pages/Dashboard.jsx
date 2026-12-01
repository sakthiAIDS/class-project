import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import API from "../components/api";

function Dashboard(){
              








    const location = useLocation();
    const[userdata,setUserdata] = useState("");

    //function displaydata(){
    //    setUserdata(location.state);
    //   console.log(userdata)
    //}

    useEffect(()=>{
        setUserdata(location.state);
    },[]);

    const checkendpoint = async() => {
        const response = await API.get("/api/get");
        console.log(response.data)
    }
    return(
        <div>
        <h1>Dashboard</h1>
        <button> {userdata?.username}</button><br></br>
        <button>{userdata?.password}</button>
        <button onClick={checkendpoint}>Check API</button>
        
        </div>
    );
}
export default Dashboard