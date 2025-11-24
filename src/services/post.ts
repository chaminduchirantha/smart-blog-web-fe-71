import api from "./api"

export const createPost = async(data: any)=>{
     const res = await api.post("/post/create", data, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  })
  return res.data
}


export const getAllPost = async(page:number , limits:number)=>{
    const res = await api.get(`/post?page=${page}&limit=${limits}`)
    return res.data
}


export const getMyPot = async(page:number , limits:number)=>{
    const res = await api.get(`/post?page=${page}&limit=${limits}`)
    return res.data
}