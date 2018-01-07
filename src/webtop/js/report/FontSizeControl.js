import React, {Component} from 'react';
import * as typeUtility from '../utilities/typeUtility';

class FontSizeControl extends Component {

    render(){
        const { size, children } = this.props;

        if(!size || !typeUtility.isNumber(size) || !children){
            return null;
        }

        const rate = size / 12;
        const fontStyle = {
            fontSize: '12px',
            transform: `scale(${rate})`,
        };

        if (this.props.width) {
            fontStyle.width = this.props.width / rate;

            if (this.props.keepPosition) {
                fontStyle.transform += ` translateX(${(this.props.width - fontStyle.width)/2 - 3}px)`
            }
        }

        fontStyle['-webkit-transform'] = fontStyle.transform;

        return (
            <div style={fontStyle}>{children}</div>
        )
    }
}

module.exports = FontSizeControl;