import React from 'react';
import {View} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const StarRating = ({rating}) => {
  const maxStars = 5;
  const stars = [];

  for (let i = 1; i <= maxStars; i++) {
    if (i <= rating) {
      // Fully filled star
      stars.push(<FontAwesome key={i} name="star" size={15} color="#EBB65B" />);
    } else if (i - 0.5 <= rating) {
      // Half-filled star
      stars.push(
        <FontAwesome
          key={i}
          name="star-half-empty"
          size={15}
          color="#EBB65B"
        />,
      );
    } else {
      // Empty star
      stars.push(
        <FontAwesome key={i} name="star-o" size={15} color="#EBB65B" />,
      );
    }
  }

  return (
    <View style={{flexDirection: 'row', paddingHorizontal: 2}}>{stars}</View>
  );
};

export default StarRating;
