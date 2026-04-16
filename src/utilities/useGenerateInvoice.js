import RNHTMLtoPDF from 'react-native-html-to-pdf';
import { generateHtmlContent } from './pdfUtils';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import { Platform } from 'react-native';

export const useGenerateInvoice = () => {
  const generatePdf = async (
    order,
    bookingInfo,
    address,
    invoiceNumber,
    invoiceInfo,
    billingDetails,
    termsConditions,
    userDataFromContext,
    serviceOrders,
    technicianData,
    profileData,
    payoutData,
  ) => {
    try {
      const pdfContent = generateHtmlContent(
        order,
        bookingInfo,
        address,
        invoiceNumber,
        invoiceInfo,
        billingDetails,
        termsConditions,
        userDataFromContext,
        serviceOrders,
        technicianData,
        profileData,
        payoutData,
      );

      const options = {
        html: pdfContent,
        fileName: `Invoice_${invoiceNumber?.toUpperCase()}`,
        directory: Platform.OS === 'android' ? 'Downloads' : 'Documents',
      };

      const file = await RNHTMLtoPDF.convert(options);

      console.log("PDF PATH:", file);
      console.log("filePath:", file.filePath);

      if (!file.filePath) {
        console.log("PDF generation failed");
        return;
      }


      if (file.filePath) {


        const destPath = `${RNFS.DownloadDirectoryPath}/Invoice_${invoiceNumber?.toUpperCase()}.pdf`;
        await RNFS.moveFile(file.filePath, destPath);
        const uri = `file://${destPath}`;

        await Share.open({
          title: "Share Invoice",
          url: uri,
          type: "application/pdf",
        });

        return file.filePath;
      }
      else {
        console.log('PDF generation failed: No file path');
        return undefined;
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      return undefined;
    }
  };

  return { generatePdf };
};
