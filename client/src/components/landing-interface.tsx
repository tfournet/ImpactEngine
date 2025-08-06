import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Calculator, Target, FileText, CheckCircle } from "lucide-react";
import { Link } from "wouter";

interface LandingInterfaceProps {
  onStartProposal: () => void;
  onStartCaseStudy: () => void;
}

export default function LandingInterface({ onStartProposal, onStartCaseStudy }: LandingInterfaceProps) {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-50 dark:text-gray-50">
            Build Compelling 
            <span className="gradient-text"> Automation Business Cases</span>
          </h1>
          <p className="text-xl text-gray-100 dark:text-gray-100 max-w-3xl mx-auto leading-relaxed">
            Use the <Link href="/impact-framework"><span className="text-primary hover:text-primary/80 underline cursor-pointer">IMPACT Framework</span></Link> to calculate ROI, demonstrate value, and create professional 
            business cases for your automation projects. Get real-time financial analysis as you enter your data.
          </p>
        </div>

        {/* Key Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center">
              <Calculator className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-50 dark:text-gray-50">Live ROI Calculations</h3>
            <p className="text-sm text-gray-200 dark:text-gray-200">
              See payback periods and savings update in real-time as you complete the form
            </p>
          </div>
          
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-50 dark:text-gray-50">IMPACT Framework</h3>
            <p className="text-sm text-gray-200 dark:text-gray-200">
              Structured methodology to quantify problems, define solutions, and realize impact
            </p>
          </div>
          
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-50 dark:text-gray-50">Professional Reports</h3>
            <p className="text-sm text-gray-200 dark:text-gray-200">
              AI-generated business cases with executive summaries and financial analysis
            </p>
          </div>
        </div>
      </div>

      {/* Intent Selection */}
      <div className="grid md:grid-cols-2 gap-6 mt-16">
        <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group" 
              onClick={onStartProposal}>
          <div className="absolute top-0 right-0 w-32 h-32 gradient-primary opacity-10 rounded-full -translate-y-16 translate-x-16"></div>
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-semibold text-gray-50 dark:text-gray-50">Future Automation Proposal</CardTitle>
              <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <CardDescription className="text-base leading-relaxed text-gray-100 dark:text-gray-100">
              Build a business case for an automation project you're planning. Calculate potential 
              ROI and create compelling proposals for stakeholders.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm text-gray-200 dark:text-gray-200">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>ROI projections and payback calculations</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-200 dark:text-gray-200">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Risk assessment and mitigation planning</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-200 dark:text-gray-200">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Professional proposal documentation</span>
              </div>
            </div>
            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" variant="default" size="lg">
              Start Building Proposal
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group" 
              onClick={onStartCaseStudy}>
          <div className="absolute top-0 right-0 w-32 h-32 gradient-primary opacity-10 rounded-full -translate-y-16 translate-x-16"></div>
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-semibold text-gray-50 dark:text-gray-50">Completed Automation Case Study</CardTitle>
              <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <CardDescription className="text-base leading-relaxed text-gray-100 dark:text-gray-100">
              Document an automation project you've already implemented. Showcase actual results 
              and create case studies to demonstrate success.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm text-gray-200 dark:text-gray-200">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Actual ROI and performance metrics</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-200 dark:text-gray-200">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Before/after impact documentation</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-200 dark:text-gray-200">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Professional case study reports</span>
              </div>
            </div>
            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" variant="default" size="lg">
              Create Case Study
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Process Overview */}
      <div className="bg-muted/30 rounded-lg p-8 mt-16">
        <div className="text-center space-y-4 mb-8">
          <h2 className="text-2xl font-semibold text-gray-50 dark:text-gray-50">How It Works</h2>
          <p className="text-gray-100 dark:text-gray-100">Three simple phases to create your business case</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto font-semibold">
              1
            </div>
            <h3 className="font-semibold text-gray-50 dark:text-gray-50">Complete Initial Form</h3>
            <p className="text-sm text-gray-200 dark:text-gray-200">
              Fill out comprehensive automation details with live ROI calculations
            </p>
          </div>
          
          <div className="text-center space-y-3">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto font-semibold">
              2
            </div>
            <h3 className="font-semibold text-gray-50 dark:text-gray-50">AI Review & Clarification</h3>
            <p className="text-sm text-gray-200 dark:text-gray-200">
              Roy analyzes your responses and asks targeted clarifying questions
            </p>
          </div>
          
          <div className="text-center space-y-3">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto font-semibold">
              3
            </div>
            <h3 className="font-semibold text-gray-50 dark:text-gray-50">Professional Report</h3>
            <p className="text-sm text-gray-200 dark:text-gray-200">
              Generate compelling business case with executive summary and financial analysis
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}