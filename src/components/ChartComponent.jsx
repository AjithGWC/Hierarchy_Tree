import React, { useEffect, useRef } from "react";
import * as am5 from "@amcharts/amcharts5";
import * as am5hierarchy from "@amcharts/amcharts5/hierarchy";
import am5themes_Animated from "@amcharts/amcharts5/themes/Animated";
import { fetchData } from "@/API/dataApi";

const ChartComponent = () => {
  const chartRef = useRef(null);
  const rootRef = useRef(null); // IMPORTANT

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchData("data");

      if (!data || data.length === 0) {
        console.warn("No data available.");
        return;
      }

      const productName = data[0].Product;

      const categoryNames = Object.keys(data[0]).filter(
        (key) => key !== "Product" && !key.endsWith("_Value")
      );

      const categories = categoryNames.map((category) => ({
        name: category,
        names: data
          .map((item) => ({
            name: item[category],
            value: item[`${category}_Value`] || 0,
          }))
          .filter((x) => x.name),
      }));

      generateChart(productName, categories);
    };

    const generateChart = (productName, categories) => {
      // CLEANUP OLD ROOT FIRST
      if (rootRef.current) {
        rootRef.current.dispose();
      }

      // CREATE NEW ROOT
      const root = am5.Root.new(chartRef.current);
      rootRef.current = root;

      root._logo?.dispose();
      root.setThemes([am5themes_Animated.new(root)]);

      const container = root.container.children.push(
        am5.Container.new(root, {
          width: am5.percent(90),
          height: am5.percent(90),
          layout: root.verticalLayout,
        })
      );

      const series = container.children.push(
        am5hierarchy.ForceDirected.new(root, {
          singleBranchOnly: false,
          downDepth: 1,
          initialDepth: 2,
          valueField: "value",
          categoryField: "name",
          childDataField: "children",
          centerStrength: 0.5,
        })
      );

      const chartData = {
        name: productName,
        children: categories.map((category) => ({
          name: category.name,
          children: category.names.map((item) => ({
            name: item.name,
            value: item.value,
          })),
        })),
      };

      series.data.setAll([chartData]);
      series.set("selectedDataItem", series.dataItems[0]);
      series.appear(1000, 100);
    };

    loadData();

    return () => {
      if (rootRef.current) rootRef.current.dispose();
    };
  }, []);

  return <div ref={chartRef} style={{ width: "100%", height: "600px" }}></div>;
};

export default ChartComponent;
