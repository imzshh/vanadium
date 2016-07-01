/**
 * Created by Administrator on 2016-6-29.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card,Checkbox,message} from 'antd';

class ProductionTrendCard extends Component {

    render(){
        const {lang,data} = this.props;
        let isTrendSelected = false,isSpecSelected = false,isRejectSelected = false,isOutofRejectSelected = false,isUndeterminedSelected = false;
        console.log('232323232',data);
        if(data){
            if(data.isTrendSelected){
                isTrendSelected = data.isTrendSelected;
            }
            if(data.isSpecSelected){
                isSpecSelected = data.isSpecSelected;
            }
            if(data.isRejectSelected){
                isRejectSelected = data.isRejectSelected;
            }
            if(data.isOutofRejectSelected){
                isOutofRejectSelected = data.isOutofRejectSelected;
            }
            if(data.isUndeterminedSelected){
                isUndeterminedSelected = data.isUndeterminedSelected;
            }
        }
        return (
            <Card title={lang.selectProductionTrend}>
                <Checkbox checked={isTrendSelected}
                          onChange={this.handleTrendChanged.bind(this)}>Trend</Checkbox>
                <Checkbox checked={isSpecSelected}
                          onChange={this.handleSpecChanged.bind(this)}>Spec</Checkbox>
                <Checkbox checked={isRejectSelected}
                          onChange={this.handleRejectChanged.bind(this)} disabled>Reject</Checkbox>
                <Checkbox checked={isOutofRejectSelected}
                          onChange={this.handleOutofRejectChanged.bind(this)}>Out Of Reject</Checkbox>
                <Checkbox checked={isUndeterminedSelected}
                          onChange={this.handleUndeterminedChanged.bind(this)}>Undetermined</Checkbox>
            </Card>
        )
    }

    handleTrendChanged(e) {
        let value = {
            key: 'isTrendSelected',
            value: e.target.checked
        };
        if(this.props.onChange){
            this.props.onChange(value);
        }
    }

    handleSpecChanged(e) {
        let value = {
            key: 'isSpecSelected',
            value: e.target.checked
        };
        if(this.props.onChange){
            this.props.onChange(value);
        }
    }

    handleRejectChanged(e) {
        let value = {
            key: 'isRejectSelected',
            value: e.target.checked
        };
        if(this.props.onChange){
            this.props.onChange(value);
        }
    }

    handleOutofRejectChanged(e) {
        let value = {
            key: 'isOutofRejectSelected',
            value: e.target.checked
        };
        if(this.props.onChange){
            this.props.onChange(value);
        }
    }

    handleUndeterminedChanged(e) {
        let value = {
            key: 'isUndeterminedSelected',
            value: e.target.checked
        };
        if(this.props.onChange){
            this.props.onChange(value);
        }
    }
}

export default reduxUtility.connectComponent({
    component: ProductionTrendCard,
    stateProps: [
        'lang'
    ],
    actionProps: []
});