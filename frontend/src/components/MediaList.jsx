import React, { useEffect, useState } from "react";
import instance from "../../axios";
import LeftBaar from "../components/LeftBaar";



const MediaList = () => {
  const [media, setMedia] = useState([]);

  useEffect(() => {
    const fetchMedia = async () => {
      try {
        const res = await instance.get("/getAllMedia");
        setMedia(res.data);
      } catch (err) {
        console.error(err.response?.data || err.message);
      }
    };
    fetchMedia();
  }, []);

  return (

    <>
<div className="" style={{display:"flex"}}>
    <div className="">
      <LeftBaar/>
    </div>
    <div className="media-list">
      <h2 className="media-title">Uploaded Media</h2>
      {media.length === 0 && <p className="no-media">No media uploaded yet.</p>}

      <div className="media-container">
        {media.map((item) => (
          <div key={item._id} className="media-item">
            {item.video?.url && (
              <div className="media-video">
                <h4>Video:</h4>
                <video src={item.video.url} controls />
              </div>
            )}

            {item.images?.length > 0 && (
              <div className="media-images">
                <h4>Images:</h4>
                <div className="image-grid">
                  {item.images.map((img, i) => (
                    <img key={i} src={img.url} alt={`uploaded-${i}`} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>


    </div>

    </>
  );
};

export default MediaList;
