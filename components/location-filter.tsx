"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { MapPin, Settings } from "lucide-react"

interface LocationFilterProps {
  radiusKm: number
  onRadiusChange: (radius: number) => void
}

export default function LocationFilter({ radiusKm, onRadiusChange }: LocationFilterProps) {
  const [tempRadius, setTempRadius] = useState(radiusKm)

  const handleApply = () => {
    onRadiusChange(tempRadius)
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          <span>Within {radiusKm}km</span>
          <Settings className="w-4 h-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Search Radius</h4>
            <p className="text-sm text-gray-600 mb-4">Adjust the distance to find food shops near you</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Distance</span>
              <span className="text-sm font-medium">{tempRadius}km</span>
            </div>

            <Slider
              value={[tempRadius]}
              onValueChange={(value) => setTempRadius(value[0])}
              max={50}
              min={1}
              step={1}
              className="w-full"
            />

            <div className="flex justify-between text-xs text-gray-500">
              <span>1km</span>
              <span>50km</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setTempRadius(radiusKm)}>
              Reset
            </Button>
            <Button size="sm" onClick={handleApply} className="flex-1">
              Apply Filter
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
