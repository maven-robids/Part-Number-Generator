fetch("data.json")
  .then(res => res.json())
  .then(data => {
    const form = document.getElementById("form");
    const descriptionOutput = document.getElementById("descriptionOutput");
    const partNumberOutput = document.getElementById("partNumberOutput");

    const selections = {};

    function createDropdownOrInput(spec) {
      const wrapper = document.createElement("div");
      const lbl = document.createElement("label");
      lbl.textContent = spec.label;

      let input;
      if (spec.typeable) {
        // Create a combo box (type or select)
        input = document.createElement("input");
        input.setAttribute("list", spec.id + "_list");
        input.placeholder = "Type or select...";

        // Create datalist for existing options
        const dataList = document.createElement("datalist");
        dataList.id = spec.id + "_list";
        spec.options.forEach(opt => {
          const option = document.createElement("option");
          option.value = opt.description; // full text in dropdown
          dataList.appendChild(option);
        });
        wrapper.appendChild(dataList);

        input.addEventListener("input", () => {
          const value = input.value.trim();
          const code = value.replace(/[^A-Z]/g, ''); // get all caps
          selections[spec.id] = {
            code: code,
            description: value
          };
          buildPart();
        });

      } else {
        // Standard dropdown
        input = document.createElement("select");
        input.innerHTML = `<option value="">Select...</option>`;
        spec.options.forEach(opt => {
          const o = document.createElement("option");
          o.value = opt.code || "";
          o.dataset.description = opt.description || "";
          o.textContent = opt.label;
          input.appendChild(o);
        });

        input.addEventListener("change", () => {
          const selected = input.options[input.selectedIndex];
          selections[spec.id] = {
            code: selected.value || "",
            description: selected.dataset.description || ""
          };
          buildPart();
        });
      }

      wrapper.appendChild(lbl);
      wrapper.appendChild(input);
      form.appendChild(wrapper);
    }

    // Category dropdown
    createDropdownOrInput({
      id: "category",
      label: "Category",
      options: data.categories,
      typeable: false
    });

    // Other specs
    data.specs.forEach(spec => createDropdownOrInput(spec));

    function buildPart() {
      const codes = [];
      const descriptions = [];

      data.partOrder.forEach(key => {
        if (selections[key]) {
          if (selections[key].code) codes.push(selections[key].code);
          if (selections[key].description) descriptions.push(selections[key].description);
        }
      });

      partNumberOutput.textContent = codes.join("-");
      descriptionOutput.textContent = descriptions.join(", ");
    }
  });
