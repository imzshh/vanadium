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
            '-webkit-transform': `scale(${rate})`,
        };

        return (
            <div style={fontStyle}>{children}</div>
        )
    }
}

module.exports = FontSizeControl;