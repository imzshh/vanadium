/**
 * Created by benyue.liu on 2016/8/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Input,message} from 'antd';

class PointNoteBox extends Component {
    render(){
        const {style,text} = this.props;

        return (
            <div>
                <Input type="textarea" style={style} defaultValue={text} disabled={true}/>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: PointNoteBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});