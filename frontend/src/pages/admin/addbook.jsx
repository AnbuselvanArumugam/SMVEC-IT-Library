import React from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { PlusCircle, BookOpen, Layers, Barcode, DollarSign, FileText, Image } from "lucide-react";
import { Server_URL } from "../../utils/config";
import { showErrorToast, showSuccessToast } from "../../utils/toasthelper";
import smvecLogo from "../../assets/smvec-logo.svg";

const AddBookForm = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key !== "coverImage") {
          formData.append(key, data[key]);
        }
      });

      if (data.coverImage && data.coverImage[0]) {
        formData.append("coverImage", data.coverImage[0]);
      }

      const authToken = localStorage.getItem("authToken");
      const url = Server_URL + "books/add";

      const response = await axios.post(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${authToken}`,
        },
      });

      const { error, message } = response.data;
      if (error) {
        showErrorToast(message);
      } else {
        showSuccessToast(message || "Book added to SMVEC IT Dept Inventory!");
        reset();
      }
    } catch (error) {
      console.error("Error adding book:", error);
      showErrorToast(error.response?.data?.message || "Failed to add book!");
    }
  };

  return (
    <div className="py-4" style={{ backgroundColor: "#f8fafc", minHeight: "calc(100vh - 120px)" }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="smvec-card p-4 p-md-5">
              
              <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
                <img src={smvecLogo} alt="SMVEC Crest" style={{ height: "45px" }} />
                <div>
                  <span className="badge badge-smvec-gold mb-1">SMVEC IT Department</span>
                  <h3 className="fw-extrabold text-slate-900 mb-0">Add New Textbook to Inventory</h3>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="row g-3">
                
                {/* Title */}
                <div className="col-md-8">
                  <label className="form-label small fw-bold text-slate-700">Book Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Artificial Intelligence: A Modern Approach"
                    {...register("title", { required: "Book title is required" })}
                    className="smvec-input"
                  />
                  {errors.title && <span className="text-danger small mt-1 d-block">{errors.title.message}</span>}
                </div>

                {/* Author */}
                <div className="col-md-4">
                  <label className="form-label small fw-bold text-slate-700">Author Name</label>
                  <input
                    type="text"
                    placeholder="Stuart Russell"
                    {...register("author", { required: "Author is required" })}
                    className="smvec-input"
                  />
                  {errors.author && <span className="text-danger small mt-1 d-block">{errors.author.message}</span>}
                </div>

                {/* Category */}
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-slate-700">IT Category Stream</label>
                  <select {...register("category", { required: "Category is required" })} className="smvec-input">
                    <option value="">Select IT Category...</option>
                    <option value="Artificial Intelligence">Artificial Intelligence &amp; ML</option>
                    <option value="Data Science">Data Science &amp; Big Data</option>
                    <option value="Web Development">Full Stack Web Development</option>
                    <option value="Cyber Security">Cyber Security &amp; Cryptography</option>
                    <option value="Cloud Computing">Cloud Computing &amp; DevOps</option>
                    <option value="Core CS">Core Computer Science</option>
                  </select>
                  {errors.category && <span className="text-danger small mt-1 d-block">{errors.category.message}</span>}
                </div>

                {/* ISBN */}
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-slate-700">ISBN / Catalog Code</label>
                  <input
                    type="text"
                    placeholder="978-0134610993"
                    {...register("isbn", { required: "ISBN is required" })}
                    className="smvec-input"
                  />
                  {errors.isbn && <span className="text-danger small mt-1 d-block">{errors.isbn.message}</span>}
                </div>

                {/* Copies */}
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-slate-700">Total Copies Available</label>
                  <input
                    type="number"
                    defaultValue="5"
                    {...register("totalCopies", { required: true, min: 1 })}
                    className="smvec-input"
                  />
                </div>

                {/* Price */}
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-slate-700">Book Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="650"
                    {...register("price", { required: true })}
                    className="smvec-input"
                  />
                </div>

                {/* Cover File */}
                <div className="col-12">
                  <label className="form-label small fw-bold text-slate-700">Cover Image File</label>
                  <input type="file" className="smvec-input" {...register("coverImage")} />
                </div>

                {/* Description */}
                <div className="col-12">
                  <label className="form-label small fw-bold text-slate-700">Textbook Description &amp; Syllabus Topics</label>
                  <textarea
                    rows="3"
                    placeholder="Reference book description..."
                    {...register("description", { required: "Description is required" })}
                    className="smvec-input"
                  ></textarea>
                  {errors.description && <span className="text-danger small mt-1 d-block">{errors.description.message}</span>}
                </div>

                <div className="col-12 mt-4">
                  <button type="submit" className="btn btn-smvec-gold btn-lg w-100 justify-content-center py-2.5">
                    <PlusCircle size={18} /> Add Book to IT Department Inventory
                  </button>
                </div>

              </form>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddBookForm;
