/**
 * Created by benyue.liu on 2017/5/8.
 */
import React, {Component, PropTypes} from 'react';

class InputColor extends Component {

    render(){
        const {value=[0,0,0]} = this.props;
        let color = `rgb(${value[0]},${value[1]},${value[2]})`;
        const lineColor = color.colorHex();
        return (
            <input className="ant-input" type="color" value={lineColor} style={{width: '100%'}}
                   onChange={this.handleColorChange.bind(this)} />
        )
    }

    handleColorChange(e){
        const {onChange} = this.props;
        const value = e.target.value;
        if(value){
            onChange && onChange(value.colorRgb());
        }
    }
}

module.exports = InputColor;