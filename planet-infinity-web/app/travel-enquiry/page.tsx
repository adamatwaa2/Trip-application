import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PlanningRequestForm } from "@/components/PlanningRequestForm";
import { LandOnlyNote } from "@/components/TravelCatalog";
import { findDestination, TRAVEL_PROGRAMS } from "@/content/travel-catalog";
import "@/app/site-management.css";
import "@/app/admin/admin.css";
export const metadata:Metadata={title:"Private Travel Enquiry",robots:{index:false,follow:true}};
export default async function TravelEnquiry({searchParams}:{searchParams:Promise<{program?:string}>}){const {program}=await searchParams;const p=TRAVEL_PROGRAMS.find(p=>p.slug===program&&p.status==="enquiry");return <section className="pi-travel-section"><Container><Breadcrumbs trail={[{label:"Travel",href:"/trips"},{label:"Private enquiry"}]}/><div className="pi-travel-form"><h1>Let’s shape your journey.</h1><LandOnlyNote/><PlanningRequestForm kind="individual" category="custom" travelContext initialDestination={p?`${p.title}, ${findDestination(p.destination)?.name ?? p.destination}`:""} preview={process.env.PI_LOCAL_PREVIEW==="1"}/></div></Container></section>;}
