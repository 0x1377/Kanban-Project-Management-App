import Button from "@/components/ui/Button";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center gap-6 min-h-[70vh]">
      <h1 className="text-4xl font-bold">
        Kanban project Management App
      </h1>

      <Button>
        Get Started
      </Button>
    </div>
  )
}