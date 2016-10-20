/**
 * Created by benyue.liu on 2016/10/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Modal,Steps,Menu,Input,Button,Form,Select,Table,Icon,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const Option = Select.Option;

class ProblemDescriptionBox extends Component {

    constructor(props){
        super(props);
        this.state = {

        };
    }

    render(){
        const {lang,data} = this.props;
        const {} = this.state;

        const divStyle = {
            width: 'auto',
            minHeight: '30px'
        };
        return (
            <div style={divStyle}>

            </div>
        )
    }

    componentWillMount(){

    }


}

export default reduxUtility.connectComponent({
    component: ProblemDescriptionBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});