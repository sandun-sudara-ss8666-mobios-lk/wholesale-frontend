import {useEffect, useState} from "react";
import {useParams} from "@/lib/router";
import Error from "../../../components/error"
import PageService from "../../../service/mainServices/PageService.js";
import LoadingSpinner from "../../../components/loading-animation/LoadingSpinner.jsx";
import {Typography} from "@mui/material";

const DynamicPageHandler = () => {
    const {dynamicPage} = useParams();
    const path = Array.isArray(dynamicPage) ? dynamicPage.join("/") : dynamicPage;
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [pageContent, setPageContent] = useState(null);
    const [pageSettings, setPageSettings] = useState(null);


    const fetchPageContent = async () => {
        if (!path || /\.(ico|png|jpg|jpeg|svg|css|js|json|map|woff|woff2|ttf)$/i.test(path)) {
            setError(true);
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const response = await PageService.getPageContent({
                slug: path,
            })
            const components = response.components;
            const main = components.find(comp => comp.type === "Main");
            setPageContent(main?.props || null);
            setPageSettings(main?.settings || null);
            setError(false);
        } catch (error) {
            setError(true);
        } finally {
            setLoading(false);
        }
    }


    useEffect(() => {
        console.log("pkdjfdsklfkdjfs")
        fetchPageContent()
    }, [path])

    if (loading) return <LoadingSpinner/>
    if (error) return <Error/>
    return (
        <div className="custom-page">
            <Typography variant="h2">{pageContent?.title}</Typography>
            <div dangerouslySetInnerHTML={{__html: pageContent?.bodyHtml}}/>
        </div>
    )
}

export default DynamicPageHandler;