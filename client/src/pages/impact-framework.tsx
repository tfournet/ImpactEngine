import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Target, Calculator, TrendingUp, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function ImpactFrameworkPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        {/* Hero Section */}
        <div className="text-center space-y-6 mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-50 dark:text-gray-50">
            The <span className="gradient-text">IMPACT Framework</span>
          </h1>
          <p className="text-xl text-gray-100 dark:text-gray-100 max-w-3xl mx-auto leading-relaxed font-normal">
            A structured methodology to build compelling business cases for automation projects. 
            Transform manual processes into strategic advantages with data-driven decision making.
          </p>
        </div>

        {/* Introduction */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-50 dark:text-gray-50">How the IMPACT Framework Transforms Automation Practices</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-slate dark:prose-invert max-w-none">
            <p className="text-lg text-gray-100 dark:text-gray-100 leading-relaxed mb-6 font-normal">
              The IMPACT Framework provides MSPs and automation professionals with a systematic approach to 
              justify automation investments. Rather than relying on gut feelings or incomplete data, this 
              framework helps you build rock-solid business cases that stakeholders can't ignore.
            </p>
            <p className="text-gray-100 dark:text-gray-100 leading-relaxed font-normal">
              Every successful automation project follows the same pattern: identify a costly problem, 
              design an elegant solution, and demonstrate undeniable value. The IMPACT Framework codifies 
              this approach into three distinct phases that guide you from initial assessment to final approval.
            </p>
          </CardContent>
        </Card>

        {/* The Three Phases */}
        <div className="space-y-8">
          <h2 className="text-3xl font-bold text-center text-gray-50 dark:text-gray-50 mb-8">The Three Phases of IMPACT</h2>
          
          {/* Phase 1: Quantify the Problem */}
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full -translate-y-16 translate-x-16"></div>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-50 dark:text-gray-50">Phase 1: Quantify the Problem</CardTitle>
                  <CardDescription className="text-lg font-normal text-gray-100 dark:text-gray-100">Identify and measure the true cost of manual processes</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-100 dark:text-gray-100 leading-relaxed font-normal">
                Before proposing any solution, you must first establish the financial impact of the status quo. 
                This phase focuses on uncovering the hidden costs of manual processes that stakeholders often overlook.
              </p>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-50 dark:text-gray-50">Direct Labor Costs</h4>
                  <ul className="space-y-2 text-sm text-gray-100 dark:text-gray-100 font-normal">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Time spent on repetitive tasks
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Hourly rates and frequency calculations
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Total monthly labor investment
                    </li>
                  </ul>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-50 dark:text-gray-50">Hidden Risk Costs</h4>
                  <ul className="space-y-2 text-sm text-gray-100 dark:text-gray-100 font-normal">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Error rates and correction time
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Compliance and security risks
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Opportunity costs and delays
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mt-6">
                <p className="text-red-400 font-medium text-sm">
                  <strong>Key Insight:</strong> Most organizations underestimate the true cost of manual processes by 40-60%. 
                  The IMPACT Framework ensures you capture both obvious and hidden costs.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Phase 2: Define the Solution */}
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -translate-y-16 translate-x-16"></div>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-50 dark:text-gray-50">Phase 2: Define the Solution</CardTitle>
                  <CardDescription className="text-lg font-normal text-gray-100 dark:text-gray-100">Design the automation approach and calculate investment requirements</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-100 dark:text-gray-100 leading-relaxed font-normal">
                With the problem clearly quantified, Phase 2 focuses on designing an elegant solution and transparently 
                presenting the investment required. This phase builds trust through honesty about costs and timelines.
              </p>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-50 dark:text-gray-50">Solution Design</h4>
                  <ul className="space-y-2 text-sm text-gray-100 dark:text-gray-100 font-normal">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Process automation scope
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Technology requirements
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Implementation timeline
                    </li>
                  </ul>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-50 dark:text-gray-50">Investment Calculation</h4>
                  <ul className="space-y-2 text-sm text-gray-100 dark:text-gray-100 font-normal">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Development and setup costs
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Ongoing maintenance expenses
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Total cost of ownership
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mt-6">
                <p className="text-blue-400 font-medium text-sm">
                  <strong>Best Practice:</strong> Present the investment transparently and position it as an enabler, 
                  not a cost center. Frame automation as a strategic capability investment.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Phase 3: Realize the IMPACT */}
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -translate-y-16 translate-x-16"></div>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-50 dark:text-gray-50">Phase 3: Realize the IMPACT</CardTitle>
                  <CardDescription className="text-lg font-normal text-gray-100 dark:text-gray-100">Calculate ROI and demonstrate strategic business value</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-100 dark:text-gray-100 leading-relaxed font-normal">
                The final phase transforms your analysis into compelling financial projections and strategic outcomes. 
                This is where you demonstrate undeniable ROI and connect automation to broader business objectives.
              </p>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-50 dark:text-gray-50">Financial Projections</h4>
                  <ul className="space-y-2 text-sm text-gray-100 dark:text-gray-100 font-normal">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Monthly and annual savings
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Payback period calculation
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      First-year ROI percentage
                    </li>
                  </ul>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-50 dark:text-gray-50">Strategic Outcomes</h4>
                  <ul className="space-y-2 text-sm text-gray-100 dark:text-gray-100 font-normal">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Operational efficiency gains
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Risk reduction and compliance
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      Team capacity for higher-value work
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mt-6">
                <p className="text-green-400 font-medium text-sm">
                  <strong>Success Formula:</strong> Lead with financial impact, then pivot to strategic value. 
                  Connect the automation to bigger business goals like growth, security, or competitive advantage.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Three-Act Story Structure */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle className="text-2xl text-center font-bold text-gray-50 dark:text-gray-50">The Three-Act Story Structure</CardTitle>
            <CardDescription className="text-center text-lg font-normal text-gray-100 dark:text-gray-100">
              Transform your IMPACT analysis into persuasive business narratives
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-red-500/20 rounded-full mx-auto flex items-center justify-center">
                  <span className="text-2xl font-bold text-red-500">1</span>
                </div>
                <h3 className="font-semibold text-gray-50 dark:text-gray-50">Act 1: The Problem</h3>
                <p className="text-sm text-gray-200 dark:text-gray-200 font-normal">
                  Present the current pain and quantify its true cost. Lead with the problem, not the solution.
                </p>
              </div>
              
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-blue-500/20 rounded-full mx-auto flex items-center justify-center">
                  <span className="text-2xl font-bold text-blue-500">2</span>
                </div>
                <h3 className="font-semibold text-gray-50 dark:text-gray-50">Act 2: The Solution</h3>
                <p className="text-sm text-gray-200 dark:text-gray-200 font-normal">
                  Present automation as the logical solution. Transparently state the investment required.
                </p>
              </div>
              
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-green-500/20 rounded-full mx-auto flex items-center justify-center">
                  <span className="text-2xl font-bold text-green-500">3</span>
                </div>
                <h3 className="font-semibold text-gray-50 dark:text-gray-50">Act 3: The IMPACT</h3>
                <p className="text-sm text-gray-200 dark:text-gray-200 font-normal">
                  Demonstrate undeniable ROI and translate numbers into strategic business outcomes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center space-y-6 mt-12">
          <h2 className="text-2xl font-bold text-gray-50 dark:text-gray-50">Ready to Build Your Business Case?</h2>
          <p className="text-lg text-gray-100 dark:text-gray-100 max-w-2xl mx-auto font-normal">
            Use our IMPACT Business Case Builder to apply this framework to your automation projects. 
            Get real-time calculations and professional reports in minutes.
          </p>
          <Link href="/">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              Start Building Your Case
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}