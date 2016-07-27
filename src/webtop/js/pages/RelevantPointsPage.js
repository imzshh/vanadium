/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class RelevantPointsPage extends Component {

    render(){
        const {lang} = this.props;
        const {shopId} = this.props.params;
        return (
            <div className='v-page-content'>
                <div className='v-fixture-content-left'></div>
                <div className='v-fixture-tools'>
                    <div className='v-toolbar'>
                        <Button >{lang.addRelevance}</Button>
                        <Button >{lang.cancelRelevance}</Button>
                        <Button >{lang.view}</Button>
                    </div>
                </div>
                <div className='v-fixture-content-right'>

                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: RelevantPointsPage,
    stateProps: [
        'lang'
    ],
    actionProps: []
});