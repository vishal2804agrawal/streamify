import axios from "axios";

// axios ak http client hai
// bhai ye ak templet hai jo har baar use hogi
//  bhai ye hamara personal curioe boy hai
export const axiosInstance = axios.create({
  baseURL: "http://localhost:5001/api",
  withCredentials: true, // send cookies with request
});
// axiosInstance ek pre-configured HTTP client hai jo har request me default baseURL use karta hai aur
//  withCredentials: true ki wajah se cookies automatically server ko send karta hai.
