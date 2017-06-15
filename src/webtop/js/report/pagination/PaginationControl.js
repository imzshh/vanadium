/**
 * Created by benyue.liu on 2017/6/15.
 */
import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';

class PaginationControl extends Component {

    render() {
        const {selected,pageSetting,componentState,lang} = this.props;
        const {top,left,fontSize,paginationType,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,zIndex};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const {pageNum = 1,total = 1} = pageSetting || {};
        let paginationContent = pageNum;
        switch (paginationType){
            case 'normal':
                paginationContent = pageNum;
                break;
            case 'normalFull':
                paginationContent = `${pageNum}/${total}`;
                break;
            case 'pageNumShort':
                paginationContent = lang.pageNumShort(pageNum);
                break;
            case 'pageNumFull':
                paginationContent = lang.pageNumFull(pageNum,total);
                break;
        }
        return <div style={defaultStyle} className={!componentState || componentState == 'edit' ? "v-report-component-wrapper-border" : ''}
                    onMouseDown={this.handleSelectPaginationComponent.bind(this)}>
            <div className="v-pagination-wrapper" style={{fontSize: fontSize || 12}}>
                {paginationContent}
            </div>
        </div>
    }

    componentDidMount(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectPaginationComponent(e){
        e = e || window.event;
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

export default reduxUtility.connectComponent({
    component: PaginationControl,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});