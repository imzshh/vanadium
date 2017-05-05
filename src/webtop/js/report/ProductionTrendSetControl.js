/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Checkbox,message} from 'antd';

class ProductionTrendCard extends Component {

    render(){
        const {value} = this.props;
        const {isTrendSelected = false,isSpecSelected = false,isRejectSelected = false,isUndeterminedSelected = false} = value || {};
        const checkboxStyle = {
            display: 'block'
        };
        return (
            <div>
                <Checkbox checked={isTrendSelected} style={checkboxStyle}
                          onChange={this.handleTrendChanged.bind(this)}>Trend</Checkbox>
                <Checkbox checked={isSpecSelected} style={checkboxStyle}
                          onChange={this.handleSpecChanged.bind(this)} disabled>Spec</Checkbox>
                <Checkbox checked={isRejectSelected} style={checkboxStyle}
                          onChange={this.handleRejectChanged.bind(this)}>Reject</Checkbox>
                <Checkbox checked={isUndeterminedSelected} style={checkboxStyle}
                          onChange={this.handleUndeterminedChanged.bind(this)}>Undetermined</Checkbox>
            </div>
        )
    }

    handleTrendChanged(e) {
        this.handleSureCheckboxValueChange({isTrendSelected: e.target.checked});
    }

    handleSpecChanged(e) {
        this.handleSureCheckboxValueChange({isSpecSelected: e.target.checked});
    }

    handleRejectChanged(e) {
        this.handleSureCheckboxValueChange({isRejectSelected: e.target.checked});
    }

    handleUndeterminedChanged(e) {
        this.handleSureCheckboxValueChange({isUndeterminedSelected: e.target.checked});
    }

    handleSureCheckboxValueChange(vl){
        const {value,onChange} = this.props;
        let checkboxValues = vl;
        if(value && vl){
            checkboxValues = Object.assign({},value,vl);
        }
        onChange && onChange(checkboxValues);
    }
}

export default reduxUtility.connectComponent({
    component: ProductionTrendCard,
    stateProps: [
        'lang'
    ],
    actionProps: []
});