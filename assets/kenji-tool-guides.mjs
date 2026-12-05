export const toolGuides = {
  "qr": [
    "Enter a website URL or text.",
    "Generate the QR code.",
    "Download or scan the result."
  ],
  "whatsapp": [
    "Enter a phone number with country code.",
    "Add an optional message.",
    "Generate and copy the link."
  ],
  "invoice": [
    "Enter business and customer details.",
    "Add items and prices.",
    "Review and export the invoice."
  ],
  "image": [
    "Select an image from your device.",
    "Choose the desired dimensions.",
    "Resize and save the result."
  ],
  "age-calculator": [
    "Enter your birth date.",
    "Choose the reference date if available.",
    "Calculate your age."
  ],
  "case-converter": [
    "Paste your text.",
    "Choose the desired letter case.",
    "Copy the converted text."
  ],
  "json-formatter": [
    "Paste JSON data.",
    "Format or validate the JSON.",
    "Copy the result."
  ],
  "password-generator": [
    "Choose password length and options.",
    "Generate a password.",
    "Copy it to a secure password manager."
  ],
  "percentage-calculator": [
    "Choose a calculation type.",
    "Enter the required numbers.",
    "Read the calculated percentage."
  ],
  "tip-calculator": [
    "Enter the bill amount.",
    "Choose the tip percentage and number of people.",
    "Review the tip and total."
  ],
  "unit-converter": [
    "Choose the measurement category.",
    "Enter a value and select units.",
    "Read the converted value."
  ],
  "word-counter": [
    "Enter or paste your text.",
    "Review the word and character counts.",
    "Edit the text to update the counts."
  ]
};

const translatedGuides={"zh-Hans":["输入网址或文字。|生成二维码。|下载或扫描结果。","输入含国家区号的电话号码。|添加可选消息。|生成并复制链接。","输入商家及客户资料。|添加项目和价格。|核对并导出发票。","从设备选择图片。|选择所需尺寸。|调整尺寸并保存。","输入出生日期。|如可用，选择参考日期。|计算年龄。","粘贴文字。|选择所需大小写。|复制转换后的文字。","粘贴 JSON 数据。|格式化或验证 JSON。|复制结果。","选择密码长度和选项。|生成密码。|复制到安全的密码管理器。","选择计算类型。|输入所需数字。|查看百分比结果。","输入账单金额。|选择小费比例和人数。|查看小费及总额。","选择计量类别。|输入数值并选择单位。|查看转换结果。","输入或粘贴文字。|查看字数和字符数。|编辑文字以更新统计。"],"es":["Introduce una URL o texto.|Genera el código QR.|Descarga o escanea el resultado.","Introduce un teléfono con código de país.|Añade un mensaje opcional.|Genera y copia el enlace.","Introduce los datos de empresa y cliente.|Añade artículos y precios.|Revisa y exporta la factura.","Selecciona una imagen de tu dispositivo.|Elige las dimensiones deseadas.|Redimensiona y guarda el resultado.","Introduce tu fecha de nacimiento.|Elige la fecha de referencia si está disponible.|Calcula tu edad.","Pega el texto.|Elige el formato de mayúsculas y minúsculas.|Copia el texto convertido.","Pega los datos JSON.|Formatea o valida el JSON.|Copia el resultado.","Elige la longitud y las opciones.|Genera una contraseña.|Cópiala a un gestor seguro de contraseñas.","Elige el tipo de cálculo.|Introduce los números necesarios.|Consulta el porcentaje calculado.","Introduce el importe de la cuenta.|Elige el porcentaje de propina y el número de personas.|Revisa la propina y el total.","Elige la categoría de medida.|Introduce un valor y selecciona las unidades.|Consulta el valor convertido.","Introduce o pega el texto.|Consulta el número de palabras y caracteres.|Edita el texto para actualizar los recuentos."]};
export function getToolGuide(id,locale="en"){
 const index=Object.keys(toolGuides).indexOf(id);
 return translatedGuides[locale]?.[index]?.split("|")||toolGuides[id]||[];
}
