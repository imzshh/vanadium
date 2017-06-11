/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import {Slider} from 'antd';

class SliderFormControl extends Component {

    render(){
        const {value,included,min,max,step} = this.props;
        return (
            <Slider value={value} min={min} max={max} step={step} included={included}
                         onChange={this.handleSliderValueChange.bind(this)}/>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value} = this.props;
        return nextProps.value != value;
    }

    handleSliderValueChange(value){
        const {onChange} = this.props;
        onChange(value);
    }
}

module.exports = SliderFormControl;